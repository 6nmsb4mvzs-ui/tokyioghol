# Tokyo Nights: development log

## v0.58.2: far fewer crosswalks

- There were 3,983 zebras in the city, half of them less than 13 m from the next on the same avenue: every alley mouth on an avenue had two across it, and every
  junction with lights had one on each arm. Now there are 582.
- One plan says where they are (`src/world/zebras.js`): all round where two avenues meet and at the scramble; at the foot of every tram platform; in between at a
  side street with lights, about every 120 m and only over one side of the junction; small streets have some every 150 m or more. Never at an alley, at the
  end of a road, or in the few metres between two junctions.
- Everything that belongs to a zebra reads the same plan: the stripes, the lights for people, the studded slabs, the beeping (`audio.js`) and the ways people take
  (`npc/nav.js`). Traffic lights and stop lines for cars stay where they were.
- At a junction with lights but no zebra people still cross the small street on the corner, when the lights let them.
- Checked: every part of the city one could walk to before can still be reached on foot over a crossing but for six small blocks at the edge of the city.

## v0.58.1: calm hair

- While walking, the strands of 0.58.0 trembled (the end of a strand changed direction 20 to 34 times a second), tufts on the crown jumped up with every step and
  long hair stood off sideways. The eight linked points of a strand were fighting with the hitboxes, and what the hitboxes moved went back into the speed.
- Now every strand has one soft, damped sway (`update` in `src/wear/strands.js`): the root hardly gives, the end the most, slower the longer the hair is. It is
  reckoned exactly, so it is the same at any frame rate, and jolts of the animation are evened out before they reach the hair.
- Head, neck, shoulders and clothes only say where hair cannot be. What they hold off is a place, never a push, it comes and goes softly, and the hair above leans
  out with it, so it goes over the edge of a hood in a curve.
- Hair that lies on chest and shoulders stays lying there when the head turns.
- Walking, the ends of short hair now sway about 4 mm, those of long hair about 2 cm. The cost is about a third of what it was.

## v0.58.0: hair with weight, hitboxes, curls, rounder skulls

**Strands** (`src/wear/strands.js`, new)

- The clumps of a cut are chains of points (up to 190 per head, 56 in the crowd). The first point sits in the skin. The next ones are moved by their weight,
  their stiffness (strong at the root, less further out), the air and the movement of the head, and every piece keeps its length.
- It is reckoned in the head's own space and only what differs from "upright, no wind" pulls: at rest hair lies exactly as it was cut.
- Hitboxes: the head (how far skull, face and ears reach, on the six sides of a cube), neck, shoulders and chest (a table by height), and the clothes that are
  worn round the neck (hood, collar, coat, scarf: measured from the pieces themselves). Hair that only just reaches a collar stays inside it.
- Chains that hang side by side move together. What the eye sees is smoothed along the chain, the state itself is not (that added energy).
- The animations jolt the head harder than a neck does. What is above 11 m/s2 goes into the hair as well, so that it is not thrown about.
- The cards follow the chains in the shader (`FOLLOW`), also in the shadow.

**Who has it**: the player, story people, and the ten nearest in the streets (`src/world/npc/render.js`: one float texture with a place for twelve heads; further
than 4.5 m with half the steps). Everybody else keeps the wind shader.

**Less hair** (`src/wear/hair.js`): less volume at the crown and the sides, lighter fringes.

**Texture**: eight new cuts: `mopwave`, `mopcurl`, `wolfwave`, `shagwave`, `longwave`, `bobwave`, `curly`, `coils`. In the streets part of those with a straight
cut get its wavy or curly version (`TEXTURE` in `look.js`), nine story people have one, and the salon has all of them.

**Skulls** (`src/wear/head.js`): `cranium()` shapes the head above the ears: a round dome, a back of the head, men a little shorter and wider, and differences from
person to person. The corners there are four times as fine close by. The hitbox is made from the same shape.

**Checked**: at rest no chain moves (0.0 mm), after a run it comes back to where it was; no folded cards; all cuts and versions build without errors. Time: 0.6 to
0.7 ms per frame for the player or a story person, 1.0 ms for ten people in the streets (on the build machine).

## v0.57.0: the outline of the hair

The strands of 0.56.0 were better, the outline was not: every cut was widest at the ears and had a short fringe high on the forehead, so it still looked like
a helmet.

**Why** (`src/wear/head.js`)

- Hair lay on a table of how far the skull is from its middle. Where the ears are, the table was filled in from the cheeks to the back of the head, and that
  is 1.5 to 2 cm wider than a head is there. Every cut stood off by that much.
- `skullPoint()` has the real width at the ears (`SIDE`, by height). Hair, shaved sides, hats and the arms of glasses use it now. `headPoint()` is as before.

**Cuts** (`src/wear/hair.js`)

- An outline seen from the front (`MID` up to the shoulders, `FAR` longer): fullest at the temples, in again below the ears, close to the neck.
- The flat top of the skull is filled to a round crown, less for short hair, not at all where it is shaved.
- A fringe grows from the crown forwards (`cl.top`) instead of from the hairline only, so there is no step between the two. It ends at the brows or the eyes, in
  uneven strands with skin between them. `cl.fr` may give the height where a strand ends instead of its length.
- `cl.thick`: how much of a fringe is one smooth piece (bob, long hair, straight cut fringe).
- Beside a parting the hair starts as high as the rest lies, and in front it runs down over the temples.
- Long hair: the part in front of the ears falls over the chest, the rest down the back. Waves are waves.
- Tied hair keeps two thin strands in front of the ears instead of two thick ones.

**Light** (`src/gfx/skinlight.js`, `src/player/figure.js`)

- The shine follows the shape of the head more than each single strip of hair, which left grey patches in dark hair.
- Black hair keeps a little more of the shine; the difference between light and dark strands is smaller.

**Checked**: all cuts and all three versions build without errors, with about as many triangles as before; story people, 24 street faces, salon cuts, hats
and glasses looked at from the front, the side and half way.

## v0.56.0: hair and faces made anew

Most haircuts ended in one even line round the head and looked like a bowl, with stiff strands of one width. All of them are built in another way now, and the
faces go with them: messy layers, a fringe over the brow, strong brows, tired eyes, colour in cheeks and lips.

**Hair** (`src/wear/hair.js`, `salon.js`)

- Hair grows in clumps: two to four cards start side by side, narrow, and run together to one point. Length, width, bend and twist differ from clump to clump.
- Three layers lie over each other: a dark one close to the skin, the cut itself, and loose pieces on top. Fine short hairs soften the hairline, single
  strands stand off.
- A cut is described by how long the hair is at the crown, sides, neck and brow, and by how uneven it may be. No cut ends in one straight line any more unless
  it is a blunt one.
- Combed-back cuts lie on the head instead of standing up. Tied hair has a loose fringe and pieces in front of the ears; the tail is seven strands that part.
- Under hats and hoods the hair is pressed to the head and does not come through.
- Three versions: the full one for the player and the people in scenes, one with about a fifth of the triangles for the ten people nearest to the player, and
  the light one for everybody else.
- The light on hair follows the strand.
- Loose hair swings more than before, short cuts too.
- The bowl cut is gone from the salon. Whoever wears it in a saved game keeps it.

**Faces** (`src/wear/looks.js`, `head.js`, `face.js`, `jewel.js`, `src/story/cast.js`)

- Slimmer jaws, wider cheekbones, thicker straighter brows, lids that hang a little, softer and smaller lips.
- Painted skin: reddish shade under the eyes, flushed nose and cheeks, separate lashes, thin liner on some.
- Piercings are modelled (studs, rings, bars) and follow the face when it moves. The youngest wear none except in the ears, and no make-up.
- Older people stay older, and the 24 faces of the streets stay different from each other.
- The scalp under short hair no longer throws a dark wedge in front of the ear.
- The skin between the brows slopes to the nose; an edge there looked like a line that joined the brows.

## v0.55.0: adverts for the city's own shops

The adverts were a few painted fantasy brands. Now 73 of the shops that really have branches in the city advertise, each with an advert of its own, and they
hang where adverts hang in Tokyo.

**The adverts** (new `tools/ads/`, `game/ads.js`, `src/gfx/adlist.js`)

- Every picture was made for the game: 48 product photographs (food, shoes, phones, furniture ...) modelled and lit in Blender by script (`kit.py`, `food.py`,
  `goods.py`, `photo.py`), 26 of people taken with the game's own characters in a small studio (`studio.js`, `shoot.cjs`).
- `adverts.cjs` lays them out as Japanese adverts are: one short line, the price with tax, small print, the name on its board. Names are set in plain letters;
  there are no logos, slogans or pictures of the companies. Adverts for bars carry the line about the age of 20.
- Four shapes: 2:1 for roofs and walls, 1:2 for walls and pillars, poster, and 4:1 strips. `bake.cjs` and `pack.py` put them on one page of 4096 x 4096
  (2.3 MB); `adlist.js` says what is where, how bright it glows and its mean colour, which the light of the roof boards uses.
- The page is a second texture of the sign material and of the LED screens (`u` from 4 up). It is loaded once, and the copy in memory is let go afterwards.

**Where they hang** (new `src/world/adplaces.js`)

- An advert is picked for its place: shops with a branch nearby come up more often, the same shop does not hang twice close together, and the same place
  always has the same advert.
- Roofs and walls (nearly twice as many wall adverts, larger, up to three side by side on big blank walls), LED screens, banners on department stores, both
  sides of the bus shelters.
- Stations: posters and pairs of posters in halls and corridors, lit cases on the pillars, large boards behind the tracks, boards along the platform walls.
- Trains: strips above the windows, posters by the doors, sheets hanging across the aisle. Trams and buses: strips and end walls inside, panels outside.
- Utility poles: the sign over the road and the plate at eye height that point to the nearest branch, with an arrow and the distance.
- Shops: their own poster behind the window, in a frame on the wall, on a board on the pavement and on the walls inside.
- The LED screens showed coloured stripes and dots in between; now they run one advert after the other at its true shape, now and then with a slow
  close-up before it. Nearly square screens show two, one above the other. By night they are dimmed by how light the advert is, so none glares.
- The timetable on the bus stop poles is a sheet with rows instead of a white glowing box.
- Pictures named "UNIQLO ad.png" in the folder for own shop signs take the place of that shop's advert everywhere (README).

**Checked**

- Cost against 0.54.0 at four busy places: the same draw calls and triangles within 1 to 8 %, memory within 1 %.
- 450 shops of all 330 real names built in the browser without an error; without `game/ads.js` the boards carry the shops' names.

## v0.54.0: buildings in many shapes

Nearly every building was an upright box. A good half of them (8,300 of 14,500) now have a shape of their own, 79 kinds in all, taken from the types one finds
in big cities: stepped and stacked towers, tapered, turned, round and bundled ones; blocks round a court, in L, U and T; cut and round street corners; upper
floors that lean back under Tokyo's height planes; terraces, open balconies cut into the block, stair and lift shafts; houses of two cubes, with crossed roofs,
a skirt of roof over the ground floor, dormers, barn and shed roofs. Which kind stands where depends on the building's use, its district and its plot.

**Shapes** (new `src/world/section.js`, `forms.js`, `formdetail.js`)

- A building is a list of parts. A part is a box, a box with round or cut corners, or a stack of sections that changes on the way up. `section.js` answers all
  questions about it: its outline at a height, whether a point is inside, the largest box that fits, the pieces for collisions.
- `forms.js` is the catalogue. A kind that does not fit a plot is passed over for the next. Choices use their own random numbers, so streets, plots, names
  and the places of the story are as they were (`tools/pins.mjs` holds on to the names, `tools/plain.mjs` keeps the houses next to story places plain).
- `formdetail.js` draws what belongs to a shape: roofs, railings, planted edges, parapets, dormers, canopies, and moves signs to where there is a wall.
- Walls that touch another part are left out, so there is nothing to see through and nothing that flickers.

**Rooms** (new `src/world/interiors/space.js`, `shapes.js`)

- The rooms are planned from the real outline of all parts of a storey, at floor, middle and ceiling. The hall of the lifts runs where it leaves the most
  room, in the same place on every storey of a tower; the space beside it is cut into rooms about as wide as their use wants them.
- Rooms behind glass, round, cut or leaning walls have windows at the depth of that wall. Before, rooms behind glass fronts had none.
- Houses whose upper floor stands back or to a side have their stairs where they come up inside; a house in two halves is one home.
- Checked for all 8,300: no room outside its walls, no two rooms in one place, no wall left standing in a room, every storey reached.

**Entrance halls**

- The halls with the lifts and stairs behind the front doors of blocks and towers had failed to build since 0.27.0, so the storeys above could not be
  reached and the front stood open to nothing when one came near. `layouts.js` and `cores.js` need each other; when the menus of 0.27.0 changed the order in
  which the parts are loaded, the table of rooms was filled in before the hall existed. The table looks its functions up when a room is built now.
- `tools/order.mjs` loads all parts in the order of the bundle and fails if one reads another too early. Every build runs it first.
- A room that cannot be built keeps its closed front.

**Also**

- A window stays a window behind a desk, a screen or a table; only what is taller than a person's eyes closes it.
- `tools/doors.mjs` works again (it had stopped when the workers came) and was run again.
- The film behind the start and pause screens shows the new city: the ten shots with streets and skylines were recorded again.
- In a small hall the big number of the storey keeps clear of the plates beside the doors.

## v0.53.0: the map, a film of the city, and nothing lost on quitting

**The map** (`src/ui/map.js`, new `src/ui/maplines.js`)

- The lines used to be painted into the picture of the ground: blurred close up, on top of each other where they share a street, some dashed, some
  not, and still there when their layer was off; the bus routes were missing. They are now drawn live in one style: rail thickest, then underground, tram
  and bus, each in the colour of its line, always the same width on the screen.
- Lines in the same corridor run side by side, as on a printed plan. Each line is sampled every 12 m; each sample knows the middle of its corridor and its
  own place in it. From far away the lines follow the corridor, close up they lie where the tracks are. The two directions of a bus route in one street
  are one line.
- A line and its stops belong to one layer (trains, underground, trams, buses). Picking a station dims the lines that do not call there.
- Stations are plain discs in the colour of their line, larger where lines meet. If the other line stops round the corner, a short bar joins the two
  (Shibuya). Names stand beside the marks, clear of the lines.
- The ground is close to one tone, water and parks included, and is painted again sharply for the part one looks at close up. Marks of places need air
  round them, else they are dots. The scale bar and the goods line are gone.
- The phone draws the same lines and stops.

**The film** (`src/ui/film.js`, `game/city.mp4`, `tools/film/`)

- Behind the start screen and the pause menu runs a flight over the city from dawn to night: coast, shrine island, lighthouse, river, parks, old
  streets, tower, bridge, crossing, temple, neon. It is recorded in the game with a fixed time step, so nothing in it stutters or pops up.
- While it runs the city behind it is not drawn. If it cannot be played, the start screen shows the live view over the roofs as before, and the menu
  the dimmed street.
- Found while filming: `beam()` made posts that stand upright without any width. The ropes of the Bay Bridge were only black specks; now they hang there.
  The deck of the Loop Line had a gap of 80 cm between the tracks, one looked through it onto the shops below; a covered cable channel lies there now. The
  guideway of the Bayside line had thin slits beside its guide walls. From high up a bright line lay across the far hills: the land over
  there ended before the hills began and the sky below the horizon was as bright as the one above. The moon was a disc eight times its real size with a straight line down the middle; it is a smaller ball lit
  from the side now, pale before nightfall. On hazy days the far hills stood dark behind pale buildings; they fade with the air now.
  Roads that end in the middle of a square (at the Scramble, and a dozen more) ended in a torn edge; the pavement goes straight across there now, with a
  kerb and bollards.
  Mended spots on walls were drawn as crossed white shards, now and then right over a wooden shop front. They are trowelled patches with a soft
  outline now, and only on plastered, painted or cast side walls.

**Kept over quitting** (`src/subs/keep.js`): what one has taken goes on with the time it had left, and the bag is as it was, drugs, drinks and food,
also a bottle that is already open. A new game starts sober with the usual bag.

## v0.52.0: one interface

Every screen had grown its own look: pink and yellow buttons, glass boxes, Japanese lines nobody needed, a list of keys under everything, the same
fact in two or three places. The interface is now one style sheet, and what did not help was taken out.

- **One set of parts** (`game/index.html`): three text sizes, one background, one white button, one kind of tab, one kind of list, one way to show a
  key. Panels (lift, chess, cars, map) stand at the side, choices lie in the same list as the answers of the story. The style sheets that sat in
  the modules are gone.
- **Row of cards** (`src/ui/rail.js`): shop name and money at the top, a plain strip at the bottom with tabs, cards, name, price and button in line
  with each other. The cards stand on a nearly straight row that uses the whole width; a row that fits stands still and the choice moves along it. The reason why
  something cannot be bought stands in the button. Price tags on the cards, the scroll line and the row of keys are gone.
- **Tattoo studio** (`src/shop/studio.js`): the figure has the whole area above the strip, on a calmer background, and its feet are no longer behind the
  cards. Ink, size and angle are three controls in the line of the name; bands have no angle, so they do not show one. How to push the motif is told
  once, until it has been done.
- **Hair salon** (`src/shop/salon.js`, `src/ui/colourrow.js`): one dot per colour of the cut; the palette opens from the dot instead of standing there all the time.
- **On foot**: time, temperature and district are on the phone, where one looks for them, and no longer in a corner as well. Key hints come up
  the first three times one walks, skates or drives and then stay away (**H** brings them back). Driving shows the speed and nothing else.
- **Bag** (`src/ui/wheel.js`): one disc with the page names above it; no numbers, colour bands or second lines that say what the first says.
- **Phone**: plain wallpaper and icons, the map as sharp as the rest.
- **Map**: the list of places without counts and boxes, fewer signs when one looks from far away.
- **Cars**: the four figures that matter at the dealer, six in the workshop, green when a part makes them better.
- **Menus**: pause, settings and controls as plain lists; version, map data and updates moved to "About" in the settings.
- **Texts**: shortened all over. What is said aloud is unchanged. The drinks machine no longer asks for yen.

## v0.51.0: hair salons and tattoo studios

The desks of the 186 hair salons and barbers and of the 83 tattoo studios were there to look at. Now one can have one's hair done and get a
tattoo, and both stay: in the city, in the scenes of the story and after a restart.

- **Hair** (`src/wear/hair.js`, `salon.js`, `prints.js`): 56 plain cuts from a buzz cut to box braids and liberty spikes, in any colour, and 39 looks
  that are dyed (raccoon tails, split dye, skunk stripe, peekaboo, frosted tips, dark roots) or have a pattern drawn on (leopard, zebra, stars,
  flames, checkers). A dye is stored with every strand (which of the up to three colours it has, and where the rings are), so changing a colour costs
  nothing. What was popular was looked up on Pinterest; the cuts and patterns are drawn anew.
- **Salon** (`src/shop/salon.js`): from the desk to a free chair, sitting down, then the row of cuts from the clothes shops with somebody else
  behind it (`openHost` in `src/ui/rail.js`). The camera goes round the head; what stands less than half a metre before the face is cut away, so one
  looks as if out of the mirror. The cards are pictures of the player's own head (`src/ui/busts.js`), one drawn per frame. Then somebody cuts, the hours
  go by and it is paid. Hats and hoods come off for it and go back on.
- **Prices** (`src/shop/styles.js`): cut, colour, and bleaching when it gets a good deal lighter; barbers and chains are cheaper.
- **Tattoos** (`src/wear/flash.js`, `inkmap.js`): 75 motifs drawn in code (sigils, tribal, old school, Japanese, small ones, bands). A tattoo is a
  point on the resting body, a direction, a size and an angle; all of them are painted into one picture (2048) with a second set of texture
  coordinates for the skin, so they lie across seams and bend with the body. Bands go round arm, leg or neck.
- **Studio** (`src/shop/studio.js`): a room of its own instead of the city, with a second figure in short trunks, arms held out at an easy slant, palms open. The mouse
  pushes the motif over the skin (the ray meets the bent body, `InkMap.pick`) or turns the figure. Price and hours follow from area, density, place
  and ink. The laser takes off single ones, or all that Kai came with.
- **The bare body** (`src/wear/sculpt.js`): trunk, neck, arms and legs were separate tubes pushed into each other, which showed as soon as there was
  no shirt over them. They are now sewn together ring by ring, and the surface is shaped by some fifty muscles that lie between the bones: once for
  the hanging arms, and once more for the pose in the studio, because a shoulder looks different with the arm lifted. Under clothes the body keeps
  its old measure, so nothing comes through them. The tattoos lie on the resting body and do not care about the pose.
- The figure in the studio breathes, shifts its weight and moves its fingers a little instead of standing like a cross.
- The phone books in the phone boxes had a texture that does not exist; they have one now.
- Seventeen narrow salons had no chairs before a mirror and have them now.
- The umbrella no longer hangs in the air when the backpack is taken off in a scene.
- Hats press every new cut down above their rim, so no curls come through them. The koi on the studio walls is drawn anew.

## v0.50.1: drugs last as long as they should

The effects of drugs and drinks had a clock of their own, a real minute for an hour. The clock of the game was made slower in 0.29.0 (an hour
takes ten minutes), the drugs were not, so ten hours of LSD were over after one. Now there is only one clock.

- **The clock of the game runs the effects** (`src/subs/system.js`): their minutes are the minutes of the day, also with another time speed. With the
  clock stopped in the settings they go on at the usual pace. LSD takes ten hours of the game, a joint three, a cigarette 45 minutes.
- **Left out hours count**: skipping an hour, the workshop, a night at the police and the jumps of the story move the effects on as far
  (`TimeOfDay.skip`, `to`, `at`). A day later nothing is left.
- **Tolerance** halves in ten hours of the game.
- One dose is as strong as before. Drags and drinks add up now, as the first one is still there when the next one comes.

## v0.50.0: animals

Cats, dogs, the birds of the city and the animals of the parks were a few stiff blocks with a painted skin. They are now sculptures with a
skeleton, a coat and a way of moving of their own.

- **Bodies** (`tools/animals/`): every kind is modelled as one smooth sculpture over its skeleton and packed into `src/world/wildlife/shapes.js` with
  three levels of detail: three builds of cat, six breeds of dog (shiba, mongrel, retriever, corgi, poodle, dachshund), pigeon, crow, sparrow,
  gull, duck, goose, duckling, squirrel and turtle. `node tools/animals/bake.mjs <name>` makes one again after a change.
- **Drawing** (`src/world/wildlife/herd.js`): all animals of one skeleton in one go. Bones and coat of an animal are one row of a texture, the
  graphics card bends the body. Only the bare body throws a shadow.
- **Fur** (`fur.js`): near the camera the coat consists of up to 20 layers of hair that follow the comb of the body, are longer at the neck, the
  chest and the tail, move a little in the wind and get darker in the rain; further away there are fewer layers and in the end
  none, and on the lower graphics presets there are fewer from the start. Coats
  (`coats.js`) are painted by body part: stripes, patches, saddles, points, white chests and socks.
- **Feathers**: folded wings with their rows of feathers and bars, the shimmer on a pigeon's neck, the blue on a duck's wing. The same wing opens
  for flight.
- **Eyes and faces**: iris, pupil and a wet light in the eye, lids that blink and half close when an animal dozes, noses, whiskers, ears that
  twitch now and then.
- **Cats and dogs move** (`quadpose.js`) from the paws upwards: a paw that stands stays where it is while the body goes on over it. Walk, trot
  and gallop go over into one another; sitting, lying, loafing, sleeping curled up, licking a paw, scratching, stretching, shaking, sniffing,
  crouching and jumping are wishes that the body follows like something with weight. Knees and elbows stay below the line of the back.
- **Birds** (`birdpose.js`): the head stays still in the air while the body walks on under it, the wing beats in two parts, the feet step; pecking,
  preening, looking round, ruffled feathers, sleeping with the bill in the back.
- **Parks** (`src/world/park/creatures.js`, `critterpose.js`): squirrels run in bounds, sit up with something in their paws, dig and climb trunks; ducks and geese
  swim, dabble, graze and rest, ducklings follow; turtles sun themselves on a log with moss and slip into the water; five kinds of butterflies
  land on flowers.
- **At night** animals are as dark as the street they are in.
- **Cost**: all animals together take 0.6 to 0.9 ms of computing time a picture (before: 0.4 to 0.6), with as many triangles and draw calls as before.
- **Water**: what is mirrored in ponds and wet roads is lit now (it used to be black), the mirror lies at the height of the water, and the blurred
  reflection on wet asphalt has no grain any more.

## v0.49.0: favours for people in the city

Now and then somebody needs something done, and pays for it. It comes by itself, in another form each time, and nowhere on the screen does it
have a name: a person speaks to you in the street, a message arrives, a wallet lies on the pavement.

- **What there is** (`src/jobs/jobs.js`): a parcel for Tetsu, flowers for Kayo, food from Ren's kitchen, somebody Goro has no car for, a case for
  Rika, Tomoe's soup for somebody who is ill, the shopping of Mrs. Oda or the walk home with her, posters for Kenta's band, Emi's cat or her cake,
  boxes for Saki who is moving, a wallet that one may also keep. 10 to about 100 €, more for the longer ways.
- **How it runs**: `plan` picks doors, shops and spots of the real city near the player and puts together the steps; each step is one coroutine
  (`leg_get`, `leg_ring`, `leg_buy`, `leg_walk`, `leg_drive`, `leg_posters`, `leg_cat`, `leg_boxes`, ...). The same person comes back after a rest
  of some hours with another address, another thing or another reason. Whoever one has met once writes later on.
- **Doors**: one rings, somebody calls through the door, opens and comes out; sometimes nobody is in and there is a note. Soup and food get cold,
  a cake and a vase do not like running.
- **Hands** (`src/player/load.js`, `src/jobs/goods.js`, `src/story/pass.js`): 20 things to carry, each held the way one holds it, in third and
  first person, handed over from hand to hand. Small things go into the backpack if one wishes. Boxes are lifted with bent knees.
- **The cat** (`src/jobs/stray.js`) is one of the cats of the city that is told where to go: it runs off from running feet, and follows whoever
  crouches down and is quiet. **Posters** (`posters.js`) stay up on the poles. **Box stacks** (`piles.js`) shrink here and grow there.
- **People** (`src/story/cast.js`): Kayo, Ren, Kenta, Emi, Saki, Mrs. Oda, and six residents with three sets of clothes each.
- **Voices**: 149 lines (`src/story/script/jobs.js`, `game/voice/jobs.js`), twelve new voices; Tetsu, Rika, Tomoe and Kai keep theirs.
- **Phone**: the thread with somebody shows what one can write; what one is doing is one line on the first page, where it can also be cancelled.
- Everything is kept in the save, also in the middle of it. A chapter of the story or a race puts it on hold.

## v0.48.0: arms and hands stay outside

In many pictures a hand went through the jacket, a forearm through the other forearm, or an arm through the thighs. That is over for the people
in the streets, the characters of the story and the player: all of them now share one step between the pose and the picture.

- **The step** (`src/wear/clear.js`, new): whatever a pose asks for, the hands, the forearms and the elbows are kept outside the trunk, the head,
  the legs and the other arm. What is inside is moved to the surface, the elbow gives way, the hand tilts. Two arms that meet lie on one another,
  and the one in front stays in front. The way out grows and goes at the speed the hand itself has, so nothing jumps.
- **How big somebody is** comes from what they wear: every garment is measured once (`outline`), an outfit is the widest of its pieces (`merge`),
  and the result bends along with the hips, the spine, the chest and the legs. A down jacket needs more room than a shirt.
- **Hands that belong somewhere stay there**: in a pocket, on the steering wheel or a handlebar, in a hand-over. There only the elbow gives.
- **Poses that asked for the impossible** were corrected: hands clasped in front, one hand round the other wrist, the hand on the hip, crossed
  arms, sitting on the ground with the arms round the knees, squatting, hands on the thighs on a chair (`idles.js`, `vary.js`, `pose.js`,
  `story/poses.js`). Running and walking, the hands now pass beside the hips (`anim.js`).
- **Backpack**: when the bag comes to the front, the hand waits until it is there before it opens it (`pack.js`).
- Measured on the drawn bodies, about 38,000 pictures of 323 scenes with people and 6,000 of 182 scenes with the player. A hand more than 1 cm in
  the body: people 42 % before, 0.5 % now; player 13 % before, 0.3 % now. A hand more than 1 cm in the other arm: people 6.6 % before, 0.1 % now;
  player 8.6 % before, 1 to 2 % now, nearly all of it fingers that rest on a sleeve. What is left are single pictures within fast movements.
- Cost: about 14 millionths of a second per person nearer than 26 m, none further away.

## v0.47.0: colour and shade in the faces

The people in the streets looked pale and much alike. Their faces now have contrast where a real face has it.

- **Skin** (`src/wear/face.js`): blood under the skin at the cheeks, nose, chin and ears, a cooler jaw on men, and sun on some. Shade under the
  cheekbones, beside the nose, in the eye sockets, at the temples, under the hair and under the jaw. Brows and lashes are denser.
- **Make-up** (`rouge`, `glow` and the eye shadow of `paintFace`): blush at three places, eye shadow that darkens outwards, liner, lips from
  bare to red, plum and black. It follows the style somebody dresses in. Girls who are still young wear none (`BARE_F` in `look.js`).
- **More faces**: 24 instead of 16, among them moustaches, tired and older people. Skin tones cover a wider range, the palest are rarer (`SKIN`).
- **Places on the cheek** (`REF` in `src/wear/head.js`): the way from millimetres to the picture was wrong for the outer cheek, so whatever was
  painted there ended up beside the ear. It now follows the surface of the head.
- **No drawn seams**: the light that edges of stone and metal catch (`occlusion.js`) also drew thin lines along the polygons of faces, necks and
  shirts. People are left out of it (`NO_EDGE` in `citylight.js`: the sign of the light share in the alpha channel).
- **Neck**: the head of somebody close by ended in a jagged line above the collar and took its colour from the picture of the body. It now runs down
  into the collar in the colours of the face, also for people further away.
- The player and the people of the story are painted the same way.
- Cost: the same draw calls and triangles; about 11 MB more graphics memory for the eight new faces.

## v0.46.0: tram, underground, and lights that work together

Two new networks over the whole map, and a street network that keeps moving around them.

- **Tram** (`src/world/tram/`, new): four lines on the avenues that cross the whole island, laid out as a grid, so that one change gets
  one anywhere: 1 Nishi-Kaigan to Tsukiji, 2 Akabane to Gotanda, 3 Kita-Futō to Tennōzu, 4 Kōenji to Kiba; about 10 km of double track
  and 25 stops. The avenues were rebuilt for it: two tracks in the middle with their own paving (grass where there is room), stops on
  islands with shelters, railings and boards, wire on poles, a bridge over the railway in Shinjuku, and a turnback at each end.
- **Underground** (`src/world/metro/`, new): Sakura Line, Akane Line and Fuji Line, about 12 km of tunnel, 25 stations, changing at
  Shibuya and Tokyo, and 97 stairs in the pavements. All of it is there to be walked: from the street down, along the corridor, through
  the gates, past shops, machines and maps, by stairs or escalator to the platform with its doors, into a train, and up again somewhere
  else. The ground is cut open at each stair; under it there are rooms, not pictures. Only what is near is built, piece by piece.
- **Lights** (`src/world/phases.js`, new; `signals.js`): each avenue has its own green wave, planned over the whole network at once, with
  times that follow the width of the crossing. Trams get their own signal and their stop falls into the red, so that a car seldom waits
  for them for long. Turning right across the tracks has a green arrow. A crossing is cleared before the next side starts.
- **Traffic** (`src/world/traffic/lanes.js`, `system.js`): cars choose their way ahead over several crossings, keep off the tracks, leave
  crossings free, and no longer drive into streets they cannot get out of (208 such ways were found). On the avenues they stand 29 to
  43 % of the time instead of 51 to 55 %.
- **People** (`src/world/npc/riders.js`, new): they come down the stairs, wait on the platforms and at the stops, let others out first, sit
  or hold on inside, and get off again; the same in trains and buses. How many there are follows the hour.
- **Maps**: lines, stations, stops and stairs are drawn on the map and on the phone, and a station's card shows its next departures.
- **Sound** (`src/audio/transit.js`): the tram's bell, motor and wheels, trains in the tunnel, doors, escalators, the echo of the halls.
- **Fixed**: standing in a vehicle on a slope, one sank into the floor and could fall out of it; the floor now follows the slope. Saving
  or travelling by the map while below comes out at the nearest stair.
- Cost: 30 to 60 more draw calls on the avenues and up to 2 ms more calculation per picture beside a tram line on the test machine
  (11.3 instead of 9.0 ms in Tennōzu, the same in Ginza and Shibuya); loading takes about a tenth longer.

## v0.45.0: in between, and never quite the same twice

The player went from standing to running within a frame, took things out of the backpack with one arm while the rest stood still, and did
everything in exactly one way.

- **Feet** (`src/player/gait.js`, new): a foot on the ground stays where it is while the body goes over it, and is lifted and put down where
  the next step needs it. Setting off, the body leans ahead and one foot pushes; a few short steps carry it into the run, and from the run
  into the sprint. Stopping, the body leans back against its own speed and comes to rest over the last step. Turning on the spot takes steps.
- **Backpack** (`src/player/pack.js`, new; the loose bag with hanging straps in `model.js`, `kit.js`): four ways to get at it, all with the
  whole body: bent and turned down to the side pocket; over the shoulder into the top while the other hand pushes from below; one arm out
  of the strap and the bag swung round to the front; the bag taken off and set down beside one knee. Which one it is depends on what is
  wanted, on the speed and on chance. The board stays strapped to it. Food, clothes, umbrella and board all go this way, and back in.
- **Standing about** (`src/player/idles.js`, new; `src/wear/idles.js`): nine ways to stand (hands in the pockets, arms crossed, thumbs on the
  straps ...) that change now and then, and about forty small things in between: a yawn, a stretch, a lace tied, the hands on the knees after
  a run, a look over the shoulder, a kick at nothing. Cold, rain, night, music and being out of breath decide what is likely. They come by
  themselves; there is no menu for it. People in the street have seventeen new ones as well.
- **More than one way** (`src/player/vary.js`, new): six ways to sit on a chair or bench and four on the ground, five to lean, four at a
  railing, four jumps and four landings, five sips, four bites, four ways to carry something, three to hold the phone, the cigarette and the
  umbrella, three to reach for something, four to stand on the board. The one just seen does not come again at once. Tired, cold or
  wet, the body holds itself differently.
- **Nothing jumps** (`src/player/soft.js`, new): where one animation takes the arms or the trunk over from another, the body goes on from
  where it was and is led over in a third of a second. Before, a hand could be half a metre further on from one frame to the next.
- **Fixed**: the body hopped up 4 cm at each running step as the foot left the ground; open cans were held at a slant; the shaft of the
  umbrella went through the head.
- Cost: none that can be measured (0.15 to 0.26 ms per picture for the player, as before).

## v0.44.0: weight, wind and a proper board

- **Gravity** (`src/player/weight.js`, new): 9.81 with the drag of the air, instead of a made-up pull almost twice as strong. A standing
  jump lifts about 0.4 m, a running one 0.5 m over some 4 m. The legs have only so much force: it takes about a second to reach a full
  run and 1.4 m to stop from it (it was next to nothing, both ways), longer on wet ground, slower uphill and quicker downhill. A landing
  bends the knees by how hard it is: from 1 m hardly, from 2 to 3 m deep, with the hands down and a moment to get going again; from more
  than 4 m the player goes down on their front. The body follows kerbs and stairs instead of jumping up with them.
- **The board rides by the same rules** (`src/player/skate.js`): it takes on speed downhill, loses it uphill, leaves the ground over the
  top of a bank, and turns with some inertia. It lies on slopes and kerbs with all four wheels, leans into curves while the trucks steer,
  and the wheels turn as far as they roll.
- **Hair** (`src/gfx/air.js`, `src/wear/loose.js`, new; `src/player/figure.js`): one gusty wind for the whole city. What hair feels is
  that wind less one's own way, so it trails when running, swings on when stopping, comes to rest against the neck, and stirs a little
  when standing. Every lock moves for itself, the free end the most. The same for the player, everybody in the story and the people in
  the street; still air in rooms, cars and trains.
- **Skateboard, backpack, umbrella, phone, spray cans** (`src/player/kit.js`, new; `src/player/skin.js`): remade to real sizes. The deck is
  concave with seven plies, bolts, grip with wear and a scratched graphic; trucks with hanger, bushings and kingpin; wheels with a core.
  The bag has zips, a front pocket, padded straps with buckles, net pockets and two straps that hold the board (they hang flat without
  it), and shifts on the back; its tag swings. The umbrella has ribs, stretchers and a cord that hangs down.
- **Cans and bottles in the hand** (`src/player/itemprops.js`): drawn-in ends, rim, ring pull; ribs, shoulders, a ridged cap, printed labels.
- **Fixed**: in first person one looked into the collar while putting the board down.
- Cost: 0.03 ms more per picture for the player's calculations and 19,000 more triangles, once.

## v0.43.0: things in the machines, goods on the shelves

Vending machines were a flat picture of coloured blocks, and the shops were full of plain boxes with a dot on them.

- **Printed goods** (`src/gfx/prints.js`, new): fifteen sheets of packaging drawn at start-up: cans, bottle sleeves, wine and sake
  labels, snack bags, cartons, flat packs, electronics, chilled food, care and medicine, book covers, magazines, records, screens, book
  spines and price strips. All designs and names are our own. `cell(sheet, i)` gives one design; the rest of the game only points at them.
- **Vending machines** (`src/world/vending.js`, new): a steel cabinet with a recessed, lit case, bottles and cans standing in rows, price
  buttons under each one, a panel for coins, notes and cards, a picture and a flap. From close by the goods are modelled; further off they
  are flat pictures of the same goods. The glow at night was so strong that nothing inside could be seen; it is now about a third.
- **Small street things** (`src/world/smalls.js`, new): capsule machines outside toy, comic, game and discount shops; recycling bins with
  labels; phone booths with a phone, a shelf and directories; postboxes with slots and collection times; crates that hold fruit, books,
  records or boxes depending on the shop; food samples as dishes. Stations have fare machines on the back wall.
- **Shelves** (`src/world/interiors/packs.js`, new, `wares.js`, `parts.js`): goods stand in runs of the same thing, some two high, the odd
  one pushed back or missing, with a price strip on every board. Fridges are lit from the sides of the doors. Televisions, laptops and
  tablets show a picture. Books have printed spines and covers. Hooks carry packs that fit the shop.
- **Lit cases** (cameras, watches, jewellery, figures): the back used to be a white lamp and the goods dark specks in front of it. Now the
  lamp sits at the top and the back is in its light.
- **Through the window** (`src/gfx/shopglass.js`): rooms that are not furnished yet show the same printed goods, and the yellow card with a
  black bar on the pane became a sheet with opening hours.
- Cost, measured without a graphics card against 0.42.0: streets the same within the spread of the measurement (-4 to +6 percent), inside
  shops 5 to 16 percent more per picture.

## v0.42.0: a little fog

- **When** (`Climate.fogs()` and `fog()` in `src/world/climate.js`): every day has its own chance, worked out from the same seed as the
  weather, so the days themselves stay as they were. Fog comes at the end of a cool, damp night (more often in spring and autumn and
  after a rainy day), over wet streets once the rain has gone, and on some calm evenings. It takes a good part of an hour to come up
  and to go, the sun dries it up within two to three hours after sunrise, and there is none in storms or snow. Over 40 simulated years:
  7 percent of all hours, mostly between 3 and 8 in the morning, never on a sunny noon.
- **Where**: thicker by the water and in parks, thinner between the houses of the centre, none indoors. It lies on the ground and thins
  out upwards, so from a roof one looks down on it.
- **How** (`src/gfx/occlusion.js`): the pass that already gathers light in the air also gathers the fog, in slowly drifting banks, a
  sixteenth of the picture's points. What is close stays clear. At night it takes on the light of the lamps and signs around it, low
  sun shows in it. "Low" draws one even layer instead. Cost, measured without a graphics card: 1 to 2 percent while there is fog.
- Cars switch their lamps on in it, and the clock and the phone say so once it is thick enough to notice.
- **Fixed**: weather set by a story scene stayed until the next one, for days. The city's own weather takes over again after four hours,
  as the phone already claimed. Weather picked in the settings still stays.

## v0.41.0: light, surfaces and air

The city looked flat for one reason above all: everything that did not stand in the sun got the same grey light, whether on an open
crossing or in a lane one metre wide. By night the lamps lit only what stood right beside them. The shapes stay as they were; what
changed is how they are lit, what they are made of and how much air lies between them.

- **Indirect light** (`src/gfx/citylight.js`, new). A grid around the camera (1.25 m, four heights) knows how much sky each spot sees,
  how much sun the street and walls around it throw back, and how much light arrives from lamps, signs and shop fronts, with colour and
  direction. Houses and tree crowns stand in its way. It is worked out on the graphics card in small steps and used by every lit
  material, so walls, cars, people and trees stand in the same light.
- **Headlights** of the nearest cars are real low beams in the materials (cut-off, both lamps, houses in the way) instead of bright
  ellipses painted on the road. Cars farther away keep the painted ones and fade over.
- **Contact shading** (`occlusion.js`): it only takes away indirect light now, follows the depth more exactly, and adds a short shadow
  where feet, wheels and posts touch the ground.
- **Surfaces** (`materials.js`): joints, boards and stones have relief from what is painted darker; bare metal is metal; roughness
  varies where hands, feet and rain would wear it. Panes mirror the sky or the skyline across the street. Wet roads draw lights out
  into soft streaks, and only puddles are mirrors. Asphalt is darker and neutral, road paint no longer white.
- **Rooms behind windows** are computed from the position seen from the eye. The world position is too coarse close up, which
  frayed the frames in large panes.
- **Air**: haze has a height and a tint from the sky, so far houses pass into it step by step. Low sun and lamps in the rain
  can be seen in the air, in a quarter of the resolution. The sky has new colours for each time of day.
- **Picture**: by day only what is much brighter than sunlit white may glow; by night the glow is less than half of what it was, because
  it laid a veil over dark lanes. Edges catch a little light, so corners read without more polygons.
- **Objects**: traffic lights, pay machines at car parks and the nets over rubbish heaps have proper shapes. Skin no longer shows through short hair
  (`underHair()` in `src/wear/hair.js`). Outdoor units no longer stand on the edge of a raised yard with their base bent. The
  markers in story scenes are small dots instead of blobs a metre wide.
- **Cost**, measured without a graphics card at fixed spots: 6 to 10 percent more per picture on Low, Medium and High, about the same
  time on the processor, slightly fewer draw calls. "Low" leaves out the relief and the skyline in the panes.

## v0.40.0: faces from the side

Seen from the side, the middle of the face was pushed in: the point where the nose meets the upper lip lay 3 to 9 mm behind the
line from the brow to the chin. In real adults it lies a little in front of it. The brow of the men also stood out over a deep notch.

- **Middle of the face.** `midface()` in `src/wear/head.js` measures how far that point is behind and brings it to about 2 mm in front.
  The root and bridge of the nose, the area beside it and the lips go along by shares (`MIDZ`); lids, eyes, cheekbones and chin
  stay where they are, so faces look the same from the front. Teenagers get a little less.
- **Brow and forehead** stand back slightly (`browZ`, `foreZ` in `bones()`), and the tip of the nose hangs less.
- **Teeth.** The lower ones stood 9 mm behind the lip, so one looked past them into a gap when somebody spoke at an angle. Both rows
  now sit right behind the lips, the back teeth are darker, and the inside of the cheeks keeps off the skin.

## v0.39.0: calmer lids, faces that are not stretched

The eyelids stood out and the faces looked pulled long. Measured against real adults, the heads were too narrow for their
height, the eyes too short (24 to 30 mm, now 29 to 34) and slanted by up to eleven degrees (now about five), and a fold ran from the
brow down to the nose.

- **Proportions.** Heads are wider and no longer drawn up (`headX`, `headY` in `bones()`, `src/wear/looks.js`). The outline runs from the
  cheekbone to the chin without the dent that made the mouth stand out; "hollow" and "cheek" in a description do less than before.
- **Eyes.** Longer at both corners and nearly level; men's are a little more open. The fold lies low over the lashes and stops before
  the nose. The groove under the eye came from a negative `eyeBag`, which is why it is slightly positive now.
- **Lids.** Their skin is as bright as the rest of the face and shaded as round as the eyeball under it, also while it is folded away
  (`n` with a fourth value in `src/wear/mesh.js` mixes a given direction with the computed one). The painted line sits on the edge
  only. Before, a closed eye was a dark patch, because all of this was stretched over the ball.
- **Blinking.** The upper lid comes down to the lower one and no further, however narrow the eye is (`moves()` in `src/wear/head.js`).
- **Nose.** The tip covers more of the nostrils, and it is dark inside them instead of outside.

## v0.38.0: eyes and mouths

The eyes looked lifeless and the lips were too big and stiff.

- **Eyes.** The iris lies behind the cornea now: it shifts a little against the edge of the lids when the eye turns, is dark above and
  bright below, and has a soft edge. The upper lid throws a shade on the eyeball that stays with the lid, the lower lid has a wet line, and
  the light leaves one small spark that is still there at night (`EYE_MAP`, `EYE_SHINE` in `src/player/figure.js`; `lidsOf` in
  `src/wear/head.js` says where the lids are). Lashes are thicker and fade out at both ends; the old ones were too thin to be drawn at all.
  In the small pictures of the crowd the spark is painted.
- **Lips.** Thinner, narrower or wider from person to person, with no hard rim: the colour grows from the edge to the line between
  them (`src/wear/looks.js`, `src/wear/face.js`). `zip()` in `src/wear/head.js` closes them up to the corners, where teeth used to show.
- **Speaking.** A mouth goes through eight shapes, about seven in a second, each running into the next: open, wide, round, pushed
  forward, pressed together (`SOUNDS` in `src/player/figure.js`). The recorded voice still says how loud. Two new expressions, `press` and
  `lipUp`. Silent lips press together or give now and then.
- **Inside the mouth.** Upper teeth can be seen, the tongue lies low and goes along with the jaw, the throat is dark. The cheek and
  the skin under the chin no longer tear when the mouth opens wide.
- **Fixed:** after a story scene the player kept the face of that scene, for example shut eyes (`calm()` in `src/player/figure.js`).

## v0.37.0: the look

The whole picture was brought closer to three reference pictures: two portraits in warm, dim light and a back alley at night.

- **Colour and light.** The cool blue-green grade is gone. Nights are a dull olive and brown, loud colours lose more of their
  strength than quiet ones, and the darkest parts are lifted a little, so walls and paving stay readable where there is no lamp
  (`mood()` in `src/gfx/render.js`, the night colours in `src/gfx/sky.js`). Rooms, also those of the story, turn to a warm brown. Days are only slightly
  more muted. Less glow round lamps; coloured signs leave only a tinge of their colour on the ground.
- **Hair.** Every lock is painted and cut as a tuft that ends in points, dark at the edges, with streaks of shine. Fewer, wider locks lie in
  layers, and eight cuts have a fringe that falls over the forehead to the eyes (`src/wear/hair.js`, `paintHair` in `src/wear/face.js`).
- **Faces.** Narrower, with clearer cheekbones and jaw, brows closer to the eyes, a calm closed mouth. The shade of the eye sockets, the sides
  of the nose, the cheeks and under the lip is painted on, strongly for men, less for women, hardly at all for children (`bones` in `src/wear/looks.js`).
- **Collars** of shirts lie flat, with a stand, a fold and two points; under a jacket they stay close to the neck (`src/wear/shapes.js`).
- **Back alleys.** Walls towards an alley that used to be shop windows are shutters nobody opens any more, or bare plaster. They carry
  tags, throw-ups, pieces and whole walls painted over many times; the letters are drawn as strokes of a can, not with a typeface, and
  are our own words (`src/gfx/spray.js`). How much depends on the district. Big stained slabs, litter, water marks, and every eight to eleven metres a
  caged lamp with old yellow glass (`alleyLamps` in `src/world/clutter.js`).
- Fixed: everybody in the crowd had a triangular hole at the front of the throat, for several versions already; skin showed through short hair.

## v0.36.0: money, cars of one's own, races, selling clothes

- Money is in euros everywhere, and a new game starts with 1,000 €.
- **Cars of one's own.** Beside the flat there is a small car park (`src/world/carlots.js`), and an old Suzuki Alto with 46 PS stands in it.
  Up to eight cars; each keeps its paint, rims, parts, dents, number plate and distance run, stays where it was left and is on the map. They are saved under
  their own key, `tokyo.cars` (`src/world/traffic/garage.js`). The post in the car park lists them all, and for a fee one that is far away is brought back.
- **Dealers.** Three yards: a cheap one, one for sports cars, one for dear ones. About thirty real cars stand on them, each with
  a year, a distance run and a price made from those; they change every five days. Buy with the paint one likes, or give the old car in return. 9 to 21 h.
- **Workshops.** Every car workshop in the city takes one's own car: engine, turbo, gearbox, tyres, brakes, suspension, weight and
  differential, up to three stages each, plus paint, rims and lights under the floor. The parts change the numbers the car drives by
  (power, mass, grip, braking, shift time), and the card shows what each does before one pays (`src/world/traffic/tune.js`, `src/ui/carmenu.js`).
- **Racing for money.** At the meets one of five people stands by their car and offers a race: 50 € to 5,000 €, everybody puts in the same and the first
  one there takes the lot. Two of them race for the cars. One's own car or any other will do. It goes from a street near by through the
  ordinary traffic to a place 0.7 to 2.3 km away, by whatever way one likes (`src/story/races.js`). The others follow their lane like the
  traffic does, but how hard they pull away, brake and take a corner comes from the figures and parts of their car. The harder ones only turn up for somebody who has won before.
- 78 new spoken lines; the five each have a voice of their own.
- **Selling clothes.** A phone app: add an item from the wardrobe, from anywhere, see what was paid for it, set a price. People
  look, buy, make an offer or pass, depending on the price, the label and time (`src/shop/resell.js`, `src/ui/vinted.js`). Second-hand shops now
  write their own tickets: most are about right, some too dear, a few much too cheap.
- Fixed: the bank card and the shopping bag were missing when paying at a till. Their material has no picture on it, and the shader asked for one.

## v0.35.0: writing to the people who sell

- The five dealers have a thread on the phone. Write, and they send a location: a corner a few streets away, at least 95 m off, where
  they stand for four hours of game time. Each has hours at which they come, and each writes the way they talk.
- `src/story/corners.js` holds 119 corners all over the city: outside of every building, a wall at the back, level ground, room in
  front, away from doors and from shops with a real name, and with a way on foot to the next road. Found by a search in the finished
  city, then looked at one by one. When a dealer is at their usual place anyway and it is near, they send that.
- At a meeting everything is on the table: each thing with its price, as many as one wants, until "That's all". It is handed over
  hand to hand (`Offer` in `pass.js`). Good Coat still gives credit, the student still runs if one runs at them, Auntie does not come in
  the rain.
- If one does not turn up they write that they have left; if one has gone far away one can ask for a closer place.
- Whoever has not been written to yet sends their number by themselves, one after the other.
- The old way still works, now with the same list of things and prices; only the man at the lockers sells what is in the locker.
  Bars, clubs, konbini and vintage shops are unchanged.
- 16 new spoken lines with the voices the five already had.

## v0.34.0: performance and light

Measured first, then changed: a benchmark that plays the same frames in the old and the new version (standing and turning, and a
drive of 360 m through Shibuya at 65 km/h), counts what goes to the graphics card, and says which part of the game each hitch belongs to.

### What the measurements said

- The graphics driver got over 1,000 draw calls a frame, most of them for the static city, one per piece and chunk.
- The whole geometry of the city lay in memory twice, once for the game and once for the graphics card: 1.4 GB of heap.
- Hitches came from work done in one go: a car model near by (up to 40 ms), a room, a street, often in the same frame.
- More than 30 draws per frame made the engine look up their shader again: panes drawn twice, and hair sharing a shadow material with clothes.
- Many triangles in the shadow map belonged to things too small or too far away for their shadow to be seen.

### What changed

| High, 1920 × 1080 | v0.33.0 | v0.34.0 |
|---|---|---|
| Shibuya, turning on the spot: median / 95 % / longest frame | 22.9 / 36.0 / 41.9 ms | 16.9 / 26.5 / 33.9 ms |
| Shibuya: draw calls per frame, mean / most | 1,082 / 1,732 | 554 / 646 |
| Park: median / 95 % / longest frame | 18.7 / 35.7 / 41.6 ms | 11.4 / 16.9 / 19.1 ms |
| Park: draw calls per frame, mean / most | 1,314 / 2,395 | 473 / 628 |
| Drive (two runs of 1,200 frames): median | 24.7 and 26.3 ms | 19.2 and 19.9 ms |
| Drive: frames over 33 ms | 192 and 237 | 66 and 54 |
| Drive: frames over 50 ms | 18 and 20 | 7 and 4 |
| Shadow triangles per frame, Shibuya | 1.64 million (one map) | 1.06 million (two maps) |
| Heap after two places | 1,448 MB | 559 MB |
| Render buffers | 152 MB | 72 MB |

The times are those of the game's own work on a slow server without a graphics card, with the drawing itself left out: good for comparing, not a frame rate. How long a graphics card takes has to be seen on a real computer.
A few long frames are left in the drive, mostly the browser clearing up memory or one big building being put together.

- **The static city in large buffers (`world/batches.js`):** what is always there is drawn with a few multi-draw calls. Each buffer keeps four lists (view, near shadow, far shadow, mirror), so culling stays as fine as before.
- **Visibility (`world/visibility.js`):** one pass over packed boxes decides for the view, both shadow maps and the mirror together. Triangles are sorted by size, so that wires, bolts and thin bars are left out
  where they would be smaller than a pixel. Rooms outside the picture or seen from behind their front are not drawn.
- **Memory:** geometry, signs and decals are released from the heap once they are on the graphics card. Multisampling happens only in the one picture that needs it.
- **Work in the background (`core/work.js`):** streets, rooms and cars share one allowance per frame and take turns. Cars are built in small steps; they come out the same, byte for byte.
- **Shaders:** panes are drawn in one pass instead of two, hair and clothes have a shadow material each. Lamps that are off or out of reach cost nothing in the shader.
- **Automatic resolution (`gfx/pace.js`):** when frames are late although the game was done early, the graphics card is the reason, and the inner resolution goes down a step. It comes back when there has been room for a while, and waits longer
  after every try that was too much. When the game itself is the reason the picture stays sharp. Can be switched off in the settings.
- **Honest frame rate:** the display never went below 20, however slow it was, and so the switch to a lower preset came late on slow computers. Both now go by the real time.
- **Shadows (`gfx/shadows.js`):** two maps for the sun and the moon instead of one: a sharp one around the player and a wide one, drawn less often. Shadows touch the feet, do not crawl, and reach over 160 m (high).
- **Contact shading (`gfx/occlusion.js`):** soft darkening in corners, under cars and shelves, at half resolution and smoothed along edges; what shines by itself is left alone. High and ultra.
- **Shade by day:** the picture gets used to the light as the eye does. Lanes and woods were almost black at noon, now one can see into them; sunlit walls keep their colours. The air towards a low sun glows. Less film grain.

### Looked at and left as it was

- People, animals and traffic already think and move less often the further away they are, and are drawn in groups. Collision works on a grid and did not show up in the profile.
- Compressed textures: they would save memory, but all pictures are painted at the start, and packing them then would cost loading time and quality.
- Streaming the far city: it is small now that it lies only on the graphics card, and always being there means it never pops in.

## v0.33.0: crashes, bicycles, friends

### What changed

- **Cars collide (`world/traffic/crash.js`):** a car that is hit leaves its lane or its place at the kerb and becomes a loose body: pushed, turned round, sliding on its tyres until it stands. Two cars share the
  blow by their weight. That goes for traffic, parked cars, the player's car and the cars of a meet, and now and then it happens without the player.
- **Damage (`damage.js`):** the sheet metal gives way where it was hit, on every level of detail. Lamps and panes break, bumpers fall off, bits lie on the road. A damaged engine is down on power, misses
  and smokes, bent wheels pull to one side, and at some point it does not go any more. The damage is saved with the car.
- **What the others do:** drivers brake, switch the hazard lights on, get out, look at the damage, say something and make a call; then they drive on or wait by the wreck while the rest finds a way round. Alarms go
  off, passers-by turn their heads. A person who is hit staggers aside or falls, clear of the car, and gets up again.
- **Repair (`repair.js`):** a workshop beats out everything or only makes the car run again; where it broke down, the breakdown service does the latter. It costs money and hours, and what comes in the evening is
  ready in the morning. Workshops are on the map (services).
- **Bicycles and scooters (`world/cycles.js`, `player/saddle.js`):** all the bicycles and scooters that stand about the city can be ridden. Legs or a small engine work against the air, the slope and the tyres; they lean into a bend as far
  as the speed asks, and hitting something hard ends on the road. The wheels touch the ground with their lowest point, feet follow the pedals and stand on the road at a stop. No tricks.
- **Friends (`story/friends.js`, `story/script/friends.js`):** between the missions and after the story one can write to the people one knows. Chats have answers to choose from. Some end with a place on the map where somebody waits for
  a few hours: a bench, a bun stall, a drinks machine at the harbour. There they talk, with voices (231 new lines, everybody with the voice they have in the story). Some come along afterwards, on foot or in the car, and
  say what comes to their mind. Who is stood up says so, and one can apologise. Some write first.
- **Light of the scenes:** scenes out in the daylight have a soft light on the faces; before, they were too dark there.

## v0.32.0: the story takes place in the city

### What changed

- **No pictures behind the windows any more (`story/view.js`, `gfx/render.js`):** what is seen through a window of a room, a train or a car is the city itself, at that spot, at that hour, with its
  traffic and its people. The city is drawn first, then the room, whose panes are holes in it.
- **Car, train and bus scenes really drive (`story/ride.js`):** the car of a scene is a car of the traffic. It keeps its lane, stops at lights and at the kerb. Who drives has both hands on the wheel, turns it, looks
  in the mirror, changes gear; the others move with every bend and every stop.
- **Bodies (`world/npc/pose.js`, `story/acting.js`, `wear/idles.js`):** nobody sits like a doll. People breathe, shift their weight, talk with their hands, look away while they think, blink, touch
  their hair, lean on things. Hands lie on legs, tables and rails instead of in them.
- **Things in hands (`story/pass.js`, `grips.js`):** every object is held the way one holds it. When something changes hands, both reach for it, one can see what it is, and it ends up in a pocket.
- **Touch:** hands on shoulders, hugs, holding hands and helping somebody up are placed on the other body. Two who hug stand cheek by cheek with their hands on the other one's back; who lies in
  somebody's arms is held at the shoulder and the head.
- **Doing things:** an instrument is played with bow and fingers, shoelaces are tied, soup is stirred in the pot, a public telephone has a receiver with a cord that is held at the ear and hung up again.
- **Things in rooms (`story/cloth.js`, `story/handset.js`):** hanging clothes, envelopes, wallets, a washbasin and shopping bags are modelled instead of being boxes.
- **Heads (`wear/head.js`, `headdata.js`, `looks.js`, `tools/head`):** new head shapes for everybody, made from the free base mesh and targets of MakeHuman (CC0). Lids, lashes, lips and ears are modelled; eyes
  rest on something and move on, they no longer stare into the camera. Hair falls in locks, has a parting and gives way when the head moves.
- **The camera of the scenes (`story/cut.js`):** it waits until the street is there, looks past parked cars, poles and signs, and shows the hands when the hands matter.
- **Blankets (`story/drape.js`):** a blanket is a cloth that takes the shape of whoever lies under it, frame by frame, hangs over the edge of the mattress and is turned back at the top.
- **Small things:** no shoes in a flat, coats without gaps at the seams, a bathroom mirror that shows the bathroom, phones whose screens show what the scene is about, money and bags one can see change hands.
  The story's cars are never parked in the picture.
- **Light:** single glaring reflections and big neon signs close by no longer put a haze over the whole picture. What lingers in the eye after a drug does not carry over a cut.
- **Subtitles** break into lines of the same length.

## v0.31.0: the story, the phone, voices, new people

### What changed

- **A story (`src/story`):** one year in the city, in 4 parts and 30 missions, with short optional meetings in between. The screenplay is plain text
  (`docs/script`), its direction lies in `story/script/part1.js` to `part4.js` in a small language of its own: who is where, what is said, which picture, what to do
  next. `parse.js` turns it into steps, `engine.js` plays them: walk, drive, race, ride, carry, use, paint, look around, look at the phone, choose an answer, wait
  for a day. The state is saved after every step, so a mission goes on where it was left.
- **How it is told:** no narrator. What happens to the people is seen beside the life in the city: work at night, a kitchen, a bus, a waiting room. It is about addiction, the love
  between two people who both use, and the friends who are lost to it.
- **Characters (`cast.js`, `actor.js`, `poses.js`):** 30 people with a face, hair, clothes, voice and manner of their own. They use the body and the clothes of
  everybody else in the city and add poses for the scenes: leaning, holding, crying, sleeping on a shoulder, hands on a table, playing the violin.
  Mouths follow the loudness of the recording.
- **Scenes (`cut.js`, `places.js`, `rooms.js`, `props.js`):** over 130 scenes with more than 1,100 pictures, most at real spots on the map, some in rooms built for them. A picture is named by
  what it is meant to show (over a shoulder, two people, hands, what somebody sees, from behind, from far away); the camera finds a free position for it, keeps
  the sides of a conversation, does not stand in walls and does not film past somebody's knees. Every scene can be skipped.
- **People who sell (`dealers.js`):** five of them, in the story and in the free city, each at a place and at hours of their own. One cheats, one gives credit, one
  runs, one does not know what she has. Nothing marks them. They never stand in a shop that has a real name.
- **What it does to him (`habit.js`):** between the fifth and the twenty-fifth mission mornings get loud, hands shake, and quiet lasts a little shorter every time. Leaving it alone costs
  bad days and then gets better.
- **A list of warm places (`moth.js`):** 41 walls, vents and doorways, on the phone's map from the middle of the story on. At night somebody sits at some of them.
- **New bodies, faces and hands for everybody (`wear`, `world/npc`):** new heads with real proportions, eyes, brows and lips, skin that has colour and takes light, tattoos on some,
  hands with five jointed fingers and nails, slimmer bodies and clothes cut to them. Hair is made of strands and locks that sit on the skull and swing.
- **Movement:** walking, running, stopping, turning, sitting down and getting up from weight and joints, for the player and the whole crowd. Standing around, the player looks at the hands,
  scratches the arm, rolls the shoulders, shifts the weight.
- **Effects (`feel.js`, `sound.js`):** waking up, being high, being sick, being in love and grief change the picture and the sound. The score is made in the game.
- **The phone (`ui/phone.js`):** it sits at the bottom left and comes to the middle of the screen with **P**, held in the hand. Messages, Map and Weather. Messages arrive with a
  sound and a small notice; places in them open in the map. The missions begin there.
- **The start screen (`ui/start.js`):** the city from above the roofs with Continue, New game, Settings and Controls. Continue puts the player back where they were:
  place, hour, weather, money and point in the story.
- **Voices (`story/voice.js`, `game/voice`):** 862 spoken lines, 45 minutes, made with ElevenLabs, a different voice for every character. One file per mission, fetched when it begins
  and dropped after it. Without them the subtitles run on their own time.
- **The street speaks (`story/street.js`, `script/street.js`):** another 220 or so lines. People talk to each other and into their phones, complain when they are bumped into or
  nearly run over, greet at the till, and answer when spoken to (**E**).

### Checks

- All 30 missions played from their first to their last step by a test player in the running game, with its rides, choices and searches, and the
  pictures of the scenes looked at. The optional meetings, the five sellers, the visitor who comes for his money and the credits as well.
- Found and fixed that way, among others: standing on a roof after a ride, cameras behind the wall of a room, people in front of a black background who could not be made
  out, hands and small things filmed past what they were about, rooms too dark to walk in at night, a visitor who did not come back, people in dark clothes
  who disappeared at night (the street now throws some light back at them).
- All 862 recordings are there. They were cut apart and matched to the text with a speech recogniser.
- The first minutes once more with nothing but keys and mouse: start screen, waking up, the messages, the place on the map, closing the game, going on at the same spot.
- The 26 older test suites run through, among them all 17,512 street-level shops and venues without a fault.
- Speed at the same four places as 0.30.0: draw calls and triangles the same within 3 %, time for the game's logic the same in the same weather, memory in use 0 to 6 % higher.
- Measured on a machine without a graphics card, so the frame rate on a real one is not known. The sounds and voices could not be listened to.

## v0.30.0: parks

### What changed

- **Three parks planned anew (`world/park/plan.js`, `map.js`):** Central Park, Yoyogi Park and the garden below the tower. Each has a height
  field with soft hills and natural shores, paths that wind through it, ponds, streams with small falls, and a place for everything.
  The ground is one surface with its own shader (`gfx/parkground.js`): lawn, meadow, forest floor, gravel, beaten earth and paving run
  into each other without a seam, with worn edges, moss, puddles in rain, leaves in autumn and snow.
- **Trees and plants (`world/flora`):** grown by rules, not stacked from boxes: trunks with roots, boughs and twigs, and leaves as clusters
  painted leaf by leaf. A dozen kinds of tree in several shapes each, bushes, hedges, ferns, grasses, reeds, water lilies, wisteria,
  ivy and flower beds. They move in the wind. All trees of the city use them. Drawn in batches with three levels of detail.
- **What stands there (`park/kit.js`, `build.js`, `courts.js`):** benches, lamps, bins, fountains, gazebos, pergolas, bridges in wood and stone, viewing
  decks, cafés, food carts, toilets, map boards, signposts, statues, an amphitheatre, gates, playgrounds, courts for soccer, basketball,
  tennis and volleyball, a skate plaza, bars to train on, a dogs' meadow, chess tables, a maintenance yard and some litter.
- **48 small parks (`park/pocket.js`):** the boxy playgrounds between the houses are gone. Each has one theme: playground, square, picnic
  tables, Japanese garden, pergola, pavilion or training bars, with hedges or rails, trees that go together and flowers.
- **People (`park/events.js`):** barbecues, picnics, ball games, frisbee, skaters, music and dance with listeners, yoga, photo groups, dog owners
  and friends on the grass. They begin out of sight, stay while the player is near and are different every time: place, size of the group,
  people, what they do. What happens depends on the hour and the weather.
- **Chess (`chess/`, `ui/chess.js`):** press E at a table with one free seat. The board opens, seen from above; pieces are clicked or dragged.
  All rules are in. The opponents differ in strength and think for a while. The board can be closed and opened again while sitting there.
- **Animals (`park/animals.js`, `fauna.js`):** squirrels that climb, ducks and geese that swim, graze and rest, turtles on logs, butterflies.
- **Seasons (`flora/season.js`):** every plant follows the date: blossom, fresh green, autumn colours, bare boughs. Leaves fall in autumn, petals
  while the cherries bloom. In winter it snows on some days and the snow stays for a while on the ground, roofs and trees. People dress for the month.
  The settings can jump to a season.
- **Night:** lamps along the paths, lit fountains, stone lanterns and low garden lights.
- **Sound (`audio/park.js`):** fountains, falls and streams, ducks and geese, a guitar or a speaker on the grass, clapping, balls on the courts, chess
  pieces set down.
- The map shows the paths, ponds and trees of the parks.
- Sitting down on a seat reached by walking could leave the player standing on top of it. Fixed.

### Checks

- All three big parks and all 48 small ones built without a picture and searched: no errors, no tree on a path or in the water, nothing standing on a
  path except the benches on the squares, bridges and decks at the height of their paths.
- Looked at in the running game: every activity, the animals, all four seasons, snow, rain and night, small parks of each kind, the map.
- Found and fixed while looking: shadows between two sprays of leaves ended in a ruled line (each painted leaf now has its own depth for the
  shadow), ferns and bamboo grass looked like crumpled paper (new shapes and paintings), loose black roots beside some trunks (removed, the
  trees have their own).
- Chess played with the mouse in the game: sit down, drag pieces, answers of the opponent, resign, new game with the other colour, leave.
- The 26 older test suites run through, among them all 17,512 street-level shops and venues without a fault.
- Speed: a pond's mirror picture was drawn even with the water behind the viewer. Now only when it is in view; it then costs about
  120 draw calls. Against 0.29.0 at the same spots: busy junction 754 draw calls (716), Central Park 926 to 1027 (732 to 813), Yoyogi Park
  780 (532). Triangles about the same. Memory in use 5 to 6 % higher.
- Measured on a machine without a graphics card, so the frame rate on a real one is not known. The sounds could not be listened to.

## v0.29.0: car meets, police, floor lighting, clock and weather

### What changed

- **Floor lighting (`traffic/neon.js`):** most tuned cars have coloured light under their sills. Which car has it, and in which
  colours, follows from the car itself. Most have one colour; some have a second one at the ends, breathe, fade or run through all
  colours. It is on at every meet, on a few tuned cars in normal traffic, and on the player's own tuned car together with its
  headlights. It shines on the ground, on what stands next to the car and into the smoke of its tyres.
- **Car meets (`traffic/meets.js`, `traffic/sites.js`):** about six at a time by night, two or three in the evening and by day, fewer in the
  rain, at random places all over the map. 33 lots and the kerbs of wide streets can have one. Each lasts a while, then another
  begins somewhere else. What happens there:
  - parked in rows, or in a circle with a car turning donuts in the middle
  - drifting: up to three cars one behind the other, round a circle or a figure of eight
  - burnouts: revs, spinning rear wheels, a rest
  - sprints: two cars side by side down a long lot, and back round for another
  - street races: two cars from a line at the kerb, round the block and back
  - people standing together or watching, and music from one of the cars
- The parked cars at a meet can be driven like any others.
- **Police:** after two and a half to five and a half minutes near a meet, two to four patrol cars come through the streets
  with light bars and sirens on. The people run, some of them to their cars. The cars leave through the ways out of the lot,
  tuned ones slide round the corners, and the patrol cars go after them. Whoever drives off in a tuned car has
  one behind them for a while. Being caught has no consequences.
- **Traffic (`traffic/system.js`):** drivers in a hurry go through lights when the junction is free and pull out round slower cars. The
  others keep to the kerb and hold back at the junction for them.
- **Tyres (`traffic/tyres.js`):** every car can leave marks and smoke now, not only the player's.
- **Sound (`audio/cars.js`, `audio/music.js`):** tyres of other cars squeal, revs while standing, two sirens whose pitch shifts as they
  pass, and a new fast piece of music for the meets.
- **Clock (`gfx/sky.js`):** an hour takes ten minutes. There are days now, starting on 1 April, and the sun rises and sets by the date.
- **Weather (`world/climate.js`, `gfx/weather.js`):** follows the figures of the Japan Meteorological Agency for Tokyo (1991 to 2020): how often
  it rains, how much sun there is and how foggy it is in each month. The same weather can last for days. The day and the
  weather are saved.
- Tyre marks looked brighter than the road on dark ground. Fixed.

### Checks

- 120 years of weather were simulated: the share of sunny, cloudy and wet days is within one percentage point of the real
  figures for April.
- Every way out of every lot was driven with the outline of a car against the walls and posts there. Three lots and two
  exits touched something and were taken out.
- A raid was simulated at every one of the 33 lots. That showed faults, now fixed: a few exits led against the
  traffic or into a dead end, cars pulling out onto the road drove into standing ones, and some waited for each other. A light
  touch between two cars in the rush at an exit still happens.
- Clock and weather: ten minutes an hour, midnight, skipping hours, saving and loading, and saves from older versions.
- All 26 test suites for buildings, rooms, shops, clothes, food and saves pass.
- Compared with v0.28.0 at the same busy junction at night: about 2 % more objects to draw and the same memory. A meet costs less
  than that junction.
- Tested on a computer without a graphics card and without sound: how smoothly it runs on a real one, and how the
  sirens and the music sound, was not checked.

## v0.28.0: real cars

### What changed

- **All cars are new.** 106 models after real ones, 304 with their versions: Japanese sports and drift cars, luxury cars,
  supercars, old-timers, Kei cars, vans, trucks and taxis. The list with all figures is in `docs/CARS.md`.
- **Bodies (`traffic/body.js`, `fittings.js`, `wheels.js`):** a body is a smooth skin over the car's own outline from the side, from
  above and in section, with real wheel arches, panel gaps, lamps, grilles, mirrors, exhausts, plates and lettering. 13 rim designs.
  Tuned versions have wide arches, wings, splitters, cambered wheels, roll cages and bucket seats.
- **Cabins (`cabin.js`):** dashboard with clocks that glow at night, wheel, pedals, gear lever, seats, belts, mirrors, on the right.
  Lit by the daylight through the windows.
- **Paint (`paint.js`):** the lacquer mirrors the sky, a skyline and, at night, the lights of the street.
- **How they drive (`drive.js`):** every car has its engine's power and torque curve, weight, gears, driven wheels and tyres. Grip goes
  with the load on each axle; turbos need a moment; stability control catches everyday cars, tuned rear-wheel drive cars
  slide and hold the slide on the throttle. Tyres leave smoke and marks (`tyres.js`), and the camera looks into the slide.
- **Traffic (`mix.js`):** what drives and parks where follows the district and the hour: limousines and supercars in the expensive
  districts, Kei cars and vans among the homes, trucks at the works, more tuned cars at night. They gather at some car parks by the
  harbour and among the works. A strong car also pulls away faster and drives closer to its limit.
- **Sound (`audio/cars.js`):** each engine layout has its own tone, from the two-cylinder to the V12, with rotary, boxer, diesel and
  electric. Turbos whistle and let off, loud exhausts crackle.
- **Own badges:** a picture named after a make in the "Tokyo Nights Signs" folder becomes its badge. The folder now takes 64 images.
- Traffic used to lean into its bends and rise when braking. It now leans out and dips.
- Containers and crane legs no longer stand on the streets of the container terminal (`shore.js`).

### Checks

- Acceleration, top speed and braking of all 106 cars were run through the same physics as in the game. 0 to 100 km/h: GT-R R35
  3.3 s, Silvia K's 7.0 s, N-BOX 12.3 s, a loaded truck about 20 s. Everyday cars never slide by more than 5 degrees, a
  drift Silvia holds about 40.
- On a busy main street among the neon signs: 1 to 10 % more draw calls, about 9 % more triangles and 120 MB more memory than 0.27.0. The slowest
  frame is about the same.
- Saved games from older versions load, with the nearest new model in place of the old car.
- Shops, streets, interiors, clothes and food: all test suites run through as before.
- Tested on a computer without a graphics card: how smoothly it runs on a real one was not measured.

## v0.27.0: food, bars, guests and one bag key

### What changed

- **Food at the counter (new: `shop/fare.js`, `menu.js`, `order.js`, `serving.js`):** 367 dishes and drinks, mainly what Tokyo eats,
  with dishes from all over the world beside it. What a place offers follows from what it is. **E** at the counter opens the
  same row of cards as in the clothes shops; after paying one chooses between eating here and taking it away.
- **Eating in (`shop/table.js`, `player/meal.js`):** the player walks to a table where nobody sits, and a waiter fetches the dish and
  brings it. After that one eats until one stands up. The dishes are cleared once the player is 9 m away or out of the place.
- **Taking away (`shop/bag.js`):** food takes one of the three places in the backpack and is eaten from the bag menu, wherever one
  is. What is left over goes back into the bag.
- **Bars and clubs:** at the bar the bartender mixes, pours or taps the drink and pushes it over, and the player drinks it.
  Every alcoholic drink adds to the alcohol effect.
- **The camera of a scene (`shop/camera.js`):** it flies from behind the player to a place from which both faces can be seen, clear of
  walls, lamps and other guests, and flies back afterwards. Also when paying for clothes. **E** skips the scene.
- **Guests (`npc/indoors.js`, `shop/guests.js`):** shops, restaurants, bars and clubs fill and empty by the hour: cafés in the morning,
  restaurants at noon and in the evening, bars and clubs at night. People come in, sit down, are served, eat, browse, dance and leave.
  At most 14 are in a room, 20 in a club.
- **Bumping into people (`npc/falls.js`):** a nudge, a step aside, a turn, a stumble or a fall and getting up, depending on speed and
  direction. It goes for the player and for two pedestrians who did not see each other. There are no voices.
- **One bag key (`ui/wheel.js`):** Tab opens the bag with the pages Items, Drugs, Misc and World and a button to each side to turn them.
  The emotes are gone. A garment from the bag is held up and looked at (`player/inspect.js`).
- **Skateboard with two keys (`player/skate.js`):** W pushes, Space does a trick chosen at random among those that suit the spot: a slide
  or grind where a kerb, ledge, rail or bench is in reach, a bigger flip over a drop, an ollie up a step, a flip or a manual on
  open ground. The push is smoother, in first person above all. The board is taken out and put away in the bag menu.

### Checks

- Every konbini and clothes shop has a till that can be reached. In restaurants, cafés and bars the way to the counter and to the
  tables was tested in samples of all kinds.
- 17,512 street-level rooms build without an error, and so do samples of upper floors, corridors, houses and stairwells.
- Played through in the running game with real keys: ordering, eating in, taking away and eating it from the bag, two drinks in
  a row, clubs, taking the board out and away.
- Laying the tables of a full restaurant took 94 ms in one frame at first; the dishes are now put down one after the other.

## v0.26.0: chains and jewellery

Accessories in the alternative style, through the whole clothing system: pool, shops, menu, backpack, wardrobe, player and people.

- **244 new pieces** that were on sale on 22 December 2026, with label and price: wallet and key chains, necklaces with
  pendants, chokers, studded and spiked cuffs, bangles, rings, earrings, face piercings, ties, bolo ties, scarves, bandanas,
  chain belts, fingerless gloves. The pool now holds 949 pieces in 102 cuts; `docs/CLOTHES.md` lists every source.
- **More places on the body:** neck, pendant, hip, wrist, ring, ear and face are separate, so they can be combined.
  A saved wardrobe from an earlier version is moved to the new places when it is loaded.
- **Models (new: `wear/jewel.js`, `wear/metal.js`):** links, studs, spikes and pendants are real shapes, laid over whatever
  is worn beneath. Metal reflects the surroundings. Pendants and hip chains hang on springs of their own and swing.
- **Shops (`interiors/retail.js`, `shop/stock.js`):** chain walls over a drawer cabinet, turning stands, hooks for hats, belts
  and bags. 523 of the 741 clothes shops keep jewellery; sports, basics and minimal shops do not.
- **People (`npc/look.js`, `closet.js`):** each style has its own habits: goth and punk wear much metal, office people a tie or
  nothing. No tie without a collar, no bracelet over a sleeve, no wallet chain sunk into the trousers.
- **Start:** the player owns and wears a double wallet chain, two chains with a cross and a studded cuff.

### Checks

- All 949 pieces build at both levels of detail. 8,784 ways between door, rails and till are clear in the 741 clothes shops.
- All 17,512 street-level rooms build without an error, and so do samples of upper floors, corridors, houses and stairwells.
- Buying a pendant, hanging it up, changing and loading an old save were played through in the running game.
- Load on the street and in a shop: within 4 % of v0.25.1.

## v0.25.1

- The rail menu and the wardrobe no longer have a scrollbar under the cards. The wheel, dragging and A / D move the row.

## v0.25.0: new people, real clothes, a home

The player and everybody in the city were remade, dressed from a pool of real clothes, and those clothes can now be
bought, carried home and worn.

### What changed

- **Bodies (new: `src/wear/`):** one default man and one default woman, slim, in a plain underlayer. Every piece of clothing
  is a layer of its own on top: 86 cuts, from baby tees to over-knee boots, each with its own painted cloth.
  Faces have a sculpted head with painted eyes, brows, make-up, freckles, piercings and ink; hair is made of strands.
- **The player (`player/figure.js`, `anim.js`):** hooded camo zip jacket over reddish hair, wide repainted jeans, worn high-tops,
  backpack and board. New walk, run, turns and idles: heel and toe roll, hips, spine and shoulders work against each other,
  weight goes from leg to leg, fingers and head follow late. The curves were written by hand, without motion capture.
- **People (`npc/look.js`, `closet.js`):** each one gets a body, a face, hair and an outfit put together from the pool by style,
  district, weather and hour. Cloth is painted in a worker, one piece at a time, and shared.
- **The pool (`wear/catalog.js`, `pool.js`):** 705 pieces that were on sale on 22 December 2026 with name, label, colour and price.
  `docs/CLOTHES.md` lists where each was found. 1 Money = 1 €. The drawings are original; no prints or logos were copied.
- **Clothes shops (`shop/stock.js`, `interiors/retail.js`):** 741 shops keep their goods on labelled rails by kind: T-shirts, shirts,
  hoodies, jackets, jeans, skirts, dresses, shoes, accessories. A clerk stands at the till and customers go from rail to rail.
- **The rail menu (`ui/rail.js`, `thumbs.js`):** a bent row of cards with a bent scrollbar; picture, name, label, kind and price.
  *Buy* starts a short scene (`shop/checkout.js`): the player walks to the counter, pays and gets the bag.
- **Backpack and wardrobe (`shop/wardrobe.js`):** three pieces fit in the backpack. What one owns, wears and carries is kept between visits.
- **Home (`world/home.js`):** a flat on the fourth floor of a small building in Kōenji, with a living room, a bedroom and a
  dressing room. Its wardrobe, and only this one, opens the same menu to hang things up and to change. A large pink pin on
  the map, a mark on the minimap, the lift and a lit plate at the door show the way.
- **Also:** travelling to a place ends facing its door; the display bicycle in shops has wheels; signs and prompts show "&".

### Checks

- Every clothes shop has a clerk and a till, and each of the 7,710 ways between door, rails and till is clear.
- All 17,512 street-level rooms build without an error, and so do samples of upper floors, corridors, houses and stairwells.
- Buying was played through with key presses and in a row of random shops; saving was tested with broken saves too.
- One crash found on the way: a customer leaving a shop beside a park stopped the game.
- Load on the street and in a shop: 3 to 11 % more draw calls than v0.24.0, the same computing time per step.

## v0.24.0: look in, walk through

Shop fronts were flat pictures, some lifts ignored whoever stood in them, and a walk through the city
met flickering surfaces, floating things, props without a body and places where one stuck on level ground.

### What changed

- **Shop windows (new: `shopglass.js`):** every painted shop front, restaurant, konbini, lobby and entrance hall is
  a pane with a room behind it, worked out per pixel: shelves, tables, a counter, clothes rails, lamps. It costs no
  geometry. Konbini, lobbies and entrance halls are lit all night, other places close. Rooms that are furnished for real
  still take over close up.
- **Lifts (`manager.js`):** the cabin tests its whole floor area, and a little beyond, for the player.
- **Getting stuck (`player.js`, `slopes.js`, `kit.js`, `world.js`):** the slope test used to see the ground under a
  flight of steps instead of the step one stands on, which barred the way up to raised plots. Entrance steps get
  steeper or turn out toward the street where the pavement drops away. Gates sit at the head of the steps,
  nothing is put in front of doors, and alleys stay passable.
- **Doors nobody could reach (new: `tools/doors.mjs`, `noentry.js`):** a search with the player's own body walks from
  every door to the street. 742 of 18,259 have no way out, nearly all in the middle of a block, and
  have no room behind them any more.
- **Flicker (z-fighting):** surfaces lying in one another were moved apart or left out.
- **See-through, floating, no body:** street skirts, roofs and ground were closed, loose parts got a mount, and
  props got colliders.
- **Signs:** hanging signs, foot signs and place-name boards were mirrored on their back.

### Checks

- All 17,512 street-level rooms build without an error, and so do samples of upper floors, corridors and houses.
- Lifts: more than 1,000 rides, each one noticed. Footbridges: 216 of 216 can be climbed. Stair streets: 49 of 50.
  Alleys: all but one of about 2,000.
- Overlapping surfaces in the same sample: 14,931 m² before, 162 m² after. Openings one can see through: 1,767 rays before, 143 after.
- One view at dusk: 320 draw calls (322 before), 3.64 M triangles (3.56 M before).
- Loading in the software renderer: 48 to 53 s, before 41 to 46 s. Not measured on a real graphics card.

## v0.23.0: colour on the walls

Houses shared a handful of grey and beige walls, all stained to the same degree.

### What changed

- **Walls (`houselayers.js`, `textures.js`):** 11 new walls, a new roof and 5 walls painted anew: lap siding, render, ribbed metal,
  two-tone, cedar, brick, shutters, timber frame, wainscot, lattice, copper, glazed tile, blocks, painted, a pale
  roof tile, and open corridors with coloured doors. The older tiles and panels are brighter and carry less dirt.
- **Colour (new: `palette.js`):** each building takes wall, roof, gable, front door, window frame, sill,
  shutter, railing, pipe and garden wall from one scheme. The schemes differ by district. The choice hangs on the position
  of the building, so the city itself is the same as before.
- **State of repair (`materials.js`, `buildings.js`, `dress.js`):** a value per building sets how strongly
  rain streaks and grime show and how many cracks and stains are added. Frames and glass keep their own
  colour on a tinted wall.
- **Small map (`map.js`):** the N was mirrored.
- **Light switch (`homes.js`):** no longer placed on a window next to the front door.

### Checks

- All 18,329 street-level rooms build without an error, and so do samples of upper floors, corridors, lifts and houses.
- Things from outdoors in rooms: 6 at street level, 8 upstairs, as in v0.22.1.
- Findings in the same sample of 460 homes: 157 before, 167 after. Windows sit elsewhere on the new walls. The five light
  switches among them were corrected afterwards.
- Loading in the software renderer: 40.1 s, before 39.7 s. The 12 new textures take about 20 MB more graphics memory.
- Looked at in the game: nine streets and roofscapes by day, three by night. Not measured on a real graphics card.

## v0.22.1: rooms put in order

A short playtest found a whiteboard hanging across a doorway, a television in front of it, and a
retaining wall one could look into. The search for more of the same went through a large sample of
homes and shops, then through everything outdoors that might reach into a room, in all of them.

### What changed

- **Homes (`flat.js`, `homes.js`, `furn.js`, `parts2.js`):** what hangs lower than 2.06 m keeps
  doorways, sliding doors and windows free. Desks and tables leave room for their chairs, chairs
  are solid, and turned pieces are measured by their real outline. The altar, plants, rugs, the
  television and the mattress on the floor were corrected one by one.
- **Shops, bars and offices (`retail.js`, `nightlife.js`, `dining.js`, `serve.js`, `layouts.js`):**
  nothing is hung behind a tall piece, lamps no longer hang in partitions or in each other, and
  the air conditioner looks for a free place.
- **Retaining walls (`collision.js`, `player.js`, `skate.js`):** steps in the ground are solid from
  the low side, for the body and for the camera.
- **Out of the rooms (new: `near.js`):** trees, bushes, pots, wires, poles, signs, flags, cones,
  gutters and aerials ask where the walls are first. They move aside, get smaller or are left out.
- **Railways (`layout.js`):** a quick check left out the width of the track, so 30 plots
  reached under the Chūō Line and its viaduct ran through flats. `clearRails` now keeps the whole
  width free, with stations, stairs and the freight yard.
- **Woods (`shore.js`):** the crowns at the foot of the mountains keep clear of houses.
- **Ground (`geo.js`):** cells shared by a block and its street were covered by neither, so the
  rough ground came up to 15 cm through the floor at the edge of some houses.

### Checks

| | v0.22.0 | v0.22.1 |
|---|---|---|
| Findings in a sample of homes | 1,894 in 416 homes | 699 in 2,156 homes |
| Street-level rooms with something from outdoors in them | 1,261 | 6 |
| Upper-floor rooms with something from outdoors in them (without railways and woods) | 110 | 8 |
| Upper-floor rooms with a railway or a wood in them | 202 | 0 |
| Walks up to a retaining wall that end with the eye inside it | 691 of 815 | 0 |
| Houses with ground above their floor | 145 | 0 |

- 1,696 of the 2,156 homes were only looked at after the last correction. What is found is small or
  meant to be so: an air conditioner over a shut window, a shower at a bathroom window, alcoves,
  mattresses and heaps of clothes one can step onto. In a doorway: one light switch.
- What is left outdoors: two flower buckets, two bicycles, a pot and some ivy, a few centimetres each;
  upstairs, leaves of a shrine tree in two flats and a few wires and signs.
- All 18,332 street-level rooms build without an error, and so do samples of upper floors, corridors
  and lifts. 18 of 14,554 buildings had to go for the railway, the others there became shorter.
- In the game: the shared house from the playtest (sat down on and stood up from all 13 seats), an
  old house that had a garden tree in its living room, the Chūō Line near Nakano, a retaining wall.

## v0.22.0: shop fronts

Only 35 of 309 named shops had a street front of their own; the rest took one of five greys.

### What changed

- **Fronts (`src/world/fronts.js`):** 67 designs for the trades: materials of piers, fascia and
  plinth, window frames, and what is added on the street side. A shop takes one by its seed
  and colours it from its board. Old wooden houses keep their front.
- **On the pavement:** wall lamps, strips of light, bulbs, clipped trees, benches, chalk boards,
  crates, clothes rails, flags, tall lit signs, notices, lanterns, door curtains, battens and food
  cases. They keep the doorway free, and the street's own clutter keeps clear of them.
- **Emblems (`src/gfx/emblems.js`):** 46 pictograms drawn for this game, one per trade, on boards,
  hanging signs, flags and chalk boards. No company's logo is reproduced anywhere.
- **Own signs (`src/gfx/ownsigns.js`, `macos/launcher.sh`):** the launcher hands images from
  "Tokyo Nights Signs" in the home folder to the game as a script beside it. They go on a second
  sheet that exists only when there are any. The file is git-ignored.

### Checks

| On the same two streets, day / night | v0.21.0 | v0.22.0 |
|---|---|---|
| Draw calls | 824 / 1,461 | 843 / 1,458 |
| Triangles | 3.52 M / 4.45 M | 3.54 M / 4.46 M |

- 3,011 of 11,733 street fronts have a design. The others are mostly stair halls, flats and old
  wooden shops.
- All 18,363 street-level rooms build without an error, as before.
- The near detail of every building with a new front was built. Nearly everything finds its
  place; flags and clothes rails are left out most often, where there is no wall for them.
- In the game: walked into a record shop, a diner and a karaoke house through their new fronts.
- Own signs: tried with test images on two shops, and the launcher's part with odd file names.
  Not yet tried on a Mac.

## v0.21.0: real places, and every floor of the houses

### What changed

**Who is where (`src/world/interiors/brands.js`, `names.js`, `place.js`)**
- **Real shops and chains:** 309 brands with a look, the trades they take and how many
  branches the city can carry. 1,011 branches stand in it. Flagships only take the big
  fronts of Ginza, Omotesandō, Harajuku, Shibuya and Shinjuku; streetwear goes to Harajuku,
  electronics and figures to Akihabara, vintage to Shimokitazawa and Kōenji; the edge of the
  map gets convenience stores, supermarkets and workwear.
- **Real independents:** 1,188 bars, cafés, restaurants and small shops carry names from the
  neighbourhood they stand in, collected from OpenStreetMap. Japanese names are translated.
  Everybody else has an invented name.
- **Lettering only:** no logos, mascots or slogans. Places with a real name never sell
  anything under the counter (`build.js` drops such items); hotels by the hour, host clubs,
  clinics, police boxes, embassies and homes keep invented names.
- **Name boards** (`shopsigns.js`) on the street for the places behind them.

**Upper floors (`floors.js`, `cores.js`, `flat.js`, `src/ui/lift.js`)**
- **7,143 entrance halls** with a lift or stairs, and about 20,900 flats behind the doors of
  open corridors. 3,008 houses have their own stairs and an upper floor.
- **Nothing is there until it is needed:** a storey is planned, built and opened when its lift
  sets off, its stairs are near or its door is a few steps away, and dropped again afterwards.

**Rooms**
- **Furniture (`furn.js`, `wares.js`, `dishes.js`, `tradekit.js`, `workkit.js`, `workkit2.js`):**
  rounded edges, cushions, turned legs, real garments, food on plates, and goods on shelves.
- **Homes (`homes.js`):** real floor plans with entry, bath, kitchen and bedrooms, 15 kinds of
  households. Nothing tall stands before a window or in the swing of a door.
- **Shops (`retail.js`)** follow a recipe per brand or trade: walls, islands, one thing you
  remember, till, fitting rooms, window display.
- **Bars and clubs (`nightlife.js`)**, over 40 looks; **cafés and restaurants (`dining.js`)**,
  over 80; **other trades (`trades.js`, `tradehalls.js`)**: salons, clinics, banks, arcades,
  karaoke, cinemas, capsule hotels, convenience stores.
- **Places of work and exercise (`works.js`)**, 68 looks: gyms with racks and treadmills,
  boxing rings, offices with desk islands and glass meeting rooms, language and art schools,
  photo and recording studios, tailors, warehouses, storage units, garages, workshops, office
  and hotel lobbies, department stores, police boxes, vending corners and smoking rooms.
- **Placing (`serve.js`):** pieces line up along walls and in rows, know which walls have
  windows, and leave the way from the door free. Rows start where the wall furniture ends.

### Checks

| | v0.20.1 | v0.21.0 |
|---|---|---|
| Street-level rooms | 11,874 | 18,363 |
| Halls with a lift or stairs to the floors above | 0 | 7,143 |
| Flats off open corridors | 0 | about 20,900 |
| Draw calls on the same two streets, day / night | 894 / 1,452 | 824 / 1,461 |

- All 18,363 street-level rooms build without an error; six are less than two thirds
  walkable (three small music venues, two narrow houses, a cinema). Samples of upper floors, corridor
  flats and houses (160 buildings each) build without an error too; two small flats among them
  are only half walkable.
- All 2,199 places with a real name were built and searched: none sells anything under the
  counter. The same search finds such items in invented places.
- In the game: walked into shops, a club, a sushi bar, a gym, lobbies and a department store,
  took a lift up to a photo studio, climbed the stairs of a house and saved the game up there.
- **Lettering** lost thin strokes at a distance (`materials.js`): fixed for all sign letters.
- **Memory:** a room's vertex buffers now serve the next room (`build.js`). Full garbage
  collections while building 171 rooms went from 24 to 6. Half of the build steps take under
  7 ms, 90 % under 17 ms; a step that meets one of those collections still takes about 120 ms.
- Still open: about 790 buildings (6 % of those with walls) have no way in. 743 of them stand
  in the middle of a block without a side on any street.

## v0.20.1: the rivers, rebuilt

A pass over every river and canal: 110 overhead views, a height comparison every half
metre along all of them, and a walk along every path and over every bridge.

### What changed

**Placement (`src/world/geo.js`, `layout.js`)**
- **The courses:** the Meguro, two canals and the head of the Kanda were moved clear of
  avenue junctions. The Meguro now comes out of a culvert in the western suburbs.
- **Riverside roads** keep an even 7 m from the water, with the path between.
- **Streets that ran along or half over the water** are cut back to the bank or cross it
  square. Blocks end at the bank, and what is left over is green verge.
- **Nothing stands in the water or on the paths:** containers and cranes at the Meguro's
  mouth, a pocket park and Akihabara station's back wall on the Kanda, vending machines,
  planters, a phone box and guard rails across the way onto a path.

**Banks (`src/world/banks.js`, new; `clip.js`, new)**
- **One continuous bank** along each side: wall, coping, paved path, planting, railings,
  cherry trees in pits, lamps and benches. Each piece is cut exactly to the streets,
  bridges and curved roads it meets.
- **Bridges:** girders, piers, footways, kerbs and parapets all come from the same outline
  as the road. The road surface and its markings carry on over the bridge.
- **Curved roads** have their pavements cut exactly to the streets that cross them, and
  their bridge parapets end at the water instead of blocking the path.

**Heights (`src/world/terrain.js`, `collision.js`)**
- **Banks no longer tower over the water:** junctions beside a river stay put and the hill
  behind gives way.
- **Bridges are level** (2 % at most) and the street climbs on either side.
- **Footways, paths and bridge kerbs** are walked on at the height they are drawn.

**Level crossings (`src/world/xings.js`, new; `shore.js`, `lines.js`)**
- The port railway used to run its ballast straight over three curved roads. They now have
  real crossings: rubber panels, dipped pavements, barriers, lights and fences.
- Rails ramp evenly down into the road at all 43 crossings, and the trains follow them.
- Barriers look for a free spot beside a road that crosses at an angle. Where two roads leave
  no room between them, there is none instead of one in the carriageway.

**Curved roads and the shore (`src/world/world.js`, `dress.js`, `shore.js`)**
- **Nothing stands on a curved road any more:** about 45 bollards, bicycles, lanterns,
  railings and barriers did. Gutter strips and tactile paving stop at its kerb.
- **The promenade slab** lying across the beach boulevard is gone.
- **Where a wide promenade turns into a narrow sea wall**, the ground between is closed.

### Checks

| | v0.20.0 | v0.20.1 |
|---|---|---|
| Samples with no ground drawn, of about 930,000 | 858 | 0 |
| Samples drawn more than 9 cm off where one walks | 16,550 | 271 |
| Samples along the paths steeper than 20 % | 33 | 0 |
| Highest ground on a bank | 5.5 m | 1.6 m |

- What is left of the height differences is planted medians and kerb edges.
- 95 bridges walked on the road and both footways without a stop. On 22 km of river path
  the only stops are where a railway fence closes the path.
- 7 bus routes, as before. 11,874 rooms, 6 fewer than before; all of them build.
- Still open: a strip of about 10 m² without ground on the steep north shore, at
  (-822, -1431), and 7 rooms where one walks less than two metres straight in.

## v0.20.0: a bigger, steeper city, and nearly every building opens

### What changed

**Bicycles (`src/world/bike.js`, `props.js`, `dress.js`)**
- **New models:** a mamachari with a basket and child seat, a cross bike, a mini velo
  and a kids' bike, replacing the old blocky one.
- **They stand properly:** both wheels rest on the walkable surface (kerbed pavements
  and lot pads included), pitched to the slope; none is parked across a kerb.

**Streets (`src/world/terrain.js`, `stairs.js`, `geo.js`)**
- **Stair streets (kaidan):** 50 alleys up steep slopes in the hilly districts are now
  stone stairways with cheek walls, handrails and lamps.
- **Steeper zaka:** hilly lanes and streets climb more steeply.
- **Three winding roads** leave the city through the western and south-western suburbs
  and along the seaside.

**Building sites and skateparks (`src/world/sites.js`, `buildings.js`, `world.js`)**
- **76 building sites** in three stages: an excavation, a rising steel frame with a
  tower crane, and a building wrapped in scaffold and mesh. They are spaced at least
  130 m apart.
- **Skateparks** in some pocket parks and on two open lots: quarter pipes, banks,
  funboxes, ledges, rails and manual pads. All of them can be ridden and ground.

**Fixes from a scan of the whole map**
- **The bright station floor:** one platform at every loop-line station glowed at night
  (the vending machine's lit material leaked into the platform floor).
- **Sunk and floating things:**
  - parked cars stood 14 cm into the parking lots, and the ground of parking lots,
    gardens, shrines and sites was hidden under the lot pads;
  - street furniture and building-front props (benches, vending machines, bollards,
    bins, scooters, pots, lamps) stood a kerb's height into the pavement;
  - corridor plant pots of upper floors were drawn on the ground floor;
  - rooftop AC units floated between their rails;
  - pocket-park grass and skatepark slabs dipped under curved ground.
- **Small things:** balcony satellite dishes clamp over the parapet, and scaffold mesh is
  lighter.

**Nearly every building can be entered (`src/world/interiors/`)**
- **About 11,800 rooms**, against 2,872 before: every building with a door that can
  reach the street (87% of the 13,555 buildings with walls).
- **161 themes** (`themes.js`), picked by district and by the kind of doorway. Brands
  are original names in the style of the shops asked for, never real ones. Among them:
  - **fashion:** streetwear, designer, avant-garde, sneaker resale, Japanese denim,
    Y2K thrift and goth shops, jewellers and watch shops;
  - **food:** burger chains, a rice-burger shop, ramen, conveyor-belt sushi, yakiniku,
    curry, udon, yakitori, pizza, kebab, bakeries, donuts, bubble tea, matcha cafés and
    kissaten;
  - **underground:** techno clubs, punk bars, listening and jazz bars, hidden bars,
    record, CD, zine, camera and retro-game shops, tattoo and piercing studios;
  - **entertainment:** karaoke boxes, pachinko, cinemas, bowling, pool halls, mahjong,
    manga and internet cafés, love hotels, host clubs, VIP rooms and live houses;
  - **everyday:** pharmacies, barbers, salons, nail bars, dentists, doctors, gyms,
    boxing and yoga studios, phone repair, florists, pet shops, supermarkets and a
    discount store;
  - **offices and others:** company and startup offices, design, recording and photo
    studios, classrooms, banks, post offices, a police box, warehouses and car
    workshops.
- **16 new room kinds** (`rooms.js`), each with its own layout: shops, restaurants,
  salons, clinics, gyms, booths, parlours, offices, studios, classrooms, counters,
  stages, lounges, workshops, galleries and vending rooms. About 50 new pieces of
  furniture (`parts2.js`) and 8 new surfaces (concrete, checker tile, rubber, camo,
  wallpaper, slats, terrazzo, shoe walls).
- **The older kinds take a theme too:** bars, clubs, clothing shops, arcades, lobbies,
  laundries and cafés get the theme's colours, wall decals, sign and a few things of
  its own (a piano in a jazz bar, horn speakers and a wall of LPs in a listening bar).
- **15 home styles** (`homes.js`) for houses and flats: family home, old wooden house,
  shared and student flats, studio, Y2K, run-down, modern condo, top-floor penthouse
  and rooftop flat, serviced suite, artist's house, grandmother's house and gamer's
  room. Beds, sofas, kitchens, bathrooms and partitions fit the room.
- **Doors that fit the building:** a house door behind its garden gate, a wicket door in
  a shutter, a steel door into a block of flats. A door that stands above the pavement
  gets a concrete stoop with a rail (335 of them). Steps up to a raised lot give way to
  the stoop, and kerb guard rails, utility poles and the handrail down a stair street
  leave room in front of a door.
- **The map, music and street life know them:**
  - two new map layers, Entertainment and Services;
  - the room's theme sets its music (or silence);
  - opening hours for the new kinds, and pedestrians walk in and out.

### Testing
- **Every room built headless:** all rooms build without an error. In all but three,
  at least 60% of the floor can be walked from the door; the three are recording
  studios, whose live room is behind glass on purpose. In all but five one can walk
  straight in for a metre and more; in the five a ticket machine or a counter end
  stands a step inside, to walk round.
- **Seats:** every seat must be reachable. Seat rows in cinemas and lecture rooms were
  too close together and are now spaced for it; a few desks and counters along walls
  lost their sit action (about 95 seats in the city).
- **In the browser:**
  - walked into 24 themed rooms and looked around: no errors. This found a dark gym
    and sports shop, missing names and missing penthouses, all fixed;
  - walked into 30 houses, 10 shops, 8 steel doors in blocks of flats and 8 shuttered
    shops from the street:
    every door opens and leads in. This found two problems: two houses in ten had the
    garden wall across the door, and opening many rooms in a row could crash
    (`openV`). Both are fixed;
  - after adding doors at the ends of facades and stoops, again: 15 houses, 6 steel
    doors, 6 shops, 6 shuttered shops and 16 stoops, every one walked into. On the way
    this found:
    - flats upstairs whose way in started on the corridor railing;
    - house doors facing a neighbour's garden wall (those houses now have no door);
    - a bathroom standing in front of the front door (it now moves to the other side);
    - stoops whose lower steps sank into the pavement (they were measured from the
      ground under them, not from the building);
    - steps up to the raised lot built over a stoop, and a guard rail, a utility pole
      and a stair-street handrail across the way out;
  - the six loop-line stations at night: no lit floors;
  - stair streets, building sites, skateparks and the new roads from the ground and
    from above.

### Changed files
- `src/world/interiors/`: `themes.js`, `rooms.js`, `homes.js`, `parts2.js` (new),
  `plan.js`, `build.js`, `layouts.js`, `manager.js`
- `src/world/`: `buildings.js`, `facade.js`, `bike.js`, `props.js`, `props2.js`,
  `dress.js`, `geo.js`, `terrain.js`, `stairs.js`, `slopes.js`, `sites.js`, `rail.js`,
  `roof.js`, `kit.js`, `vehicles.js`, `world.js`, `npc/system.js`
- `src/gfx/textures.js`, `src/ui/map.js`, `src/audio/music.js`, `src/audio/audio.js`,
  `src/player/skate.js`
- `README.md`, `version.json`, `game/game.js`, `game/version.js`

### Limitations
- **About 1,750 buildings still have no door:** their front faces a neighbour's wall
  or garden wall less than 0.8 m away, or a retaining wall more than 1.2 m high.
- **Rooftop and basement places are missing:** a rooftop pool, garden or bar,
  underground parking and basement restaurants need floors above or below the street,
  which rooms do not have yet. Penthouses and rooftop flats are top-floor flats.
- **A shop's door appears within 60 m:** further away its ground floor shows the wall
  it had before. Houses keep their painted door at any distance.
- **The rooms are empty:** pedestrians go in and out, but nobody works or sits inside.
- **No mountain roads yet:** the winding roads stay in the suburbs and on the coast.

## v0.19.1: a livelier upper body

### What changed

**Shoulders that move (`src/player/model.js`, `src/player/ik.js`)**
- **Two new shoulder bones** (`clL`, `clR`) between the chest and the upper arms. They only
  shift: up and down, forward and back.
- **The skin follows them:** the top of the shoulders, the top of the sleeves and the
  backpack straps blend onto the new bones, so the shirt moves with the shoulder.

**More motion in the torso (`src/player/anim.js`)**
- **Walking and running:**
  - each shoulder comes forward with its arm and goes back behind it;
  - a running arm also lifts its shoulder as it drives forward;
  - the chest turns against the hips more, a beat behind them, and much more when running,
    so the arms seem to drive the chest round;
  - the shoulder line rocks slightly against the pelvis.
- **Breathing in every pose:** a quicker in-breath lifts the chest and the shoulders, and a
  slower out-breath lets them settle. It is faster and shallower on the move, and adds to the
  existing heavy breathing after a sprint.
- **The upper body has weight:** a spring makes the chest dip forward slightly as each step
  lands. A second spring makes it lag to the side when the hips shift or she turns. It is
  halved on the board and in the car.
- **Standing:**
  - a slow sway and twist of the trunk on top of the weight shift;
  - the shoulder over the standing leg sits lower, and both shoulders drift a little.
- **Turning on the spot:** the chest now follows the head into the turn.

### Testing
- **Measured against v0.19.0,** chest and shoulder motion relative to the body over two seconds:

  | | Chest turn | Chest side tilt | Shoulder forward–back |
  |---|---|---|---|
  | Walking | 0.13 → 0.21 rad | 0.024 → 0.075 rad | 2.6 → 6.6 cm |
  | Running | 0.21 → 0.41 rad | 0.12 → 0.19 rad | 3.2 → 11 cm |

  When standing, shoulder rise and fall went from 2.5 mm to about 1 cm.
- **First person is no shakier:** the camera's side-to-side sway when walking is 5.1 cm
  (5.0 before) and running 3.8 cm (3.6).
- **Screenshots:**
  - front, side and back walking and running sequences, and idle over several seconds;
  - close-ups of the shoulders from the front and the back, standing and walking: no tears
    at the sleeves or the straps;
  - waving, both hands on the steering wheel and the umbrella grip, re-checked with the new bones.

### Changed files
- `src/player/model.js`, `src/player/ik.js`, `src/player/anim.js`.
- `version.json`, `docs/DEVLOG.md`.

### Limitations
- **The shoulders only shift, they do not rotate.** A shrug or a raised arm still turns at
  the shoulder joint alone.
- **The extra motion is on the player only.** People in the crowd move as before.

## v0.19.0: a smaller player, a real first-person view, more natural movement

### What changed

**Her size (`src/player/ik.js`, `model.js`, `player.js`, `skate.js`)**
- **About 1.58 m instead of 1.73 m.** The whole character is drawn at 0.91 scale, so she now
  stands at the height of the city's other women, who average about 1.58 m. Her eye height
  went from 1.60 m to 1.46 m.
- **Everything that touches the world follows the scale:** chair, bench and stool heights,
  the car seat and steering wheel, the distance from a wall when leaning, railing height and
  reach, the board's root motion and the camera pivot. The poses are still worked out in the
  character's own units, and world sizes are converted on the way in.
- **Collision capsule** 1.64 m tall on foot (was 1.75), 1.70 m on the board.

**First person (`src/player/player.js`, `anim.js`, `items.js`, `gear.js`)**
- **No more hands fixed in the view.** The arms hang and swing exactly as in third person, so
  at a level look you see the street and nothing of yourself. Look down and you see your
  chest, legs and shoes, with a hand swinging past when you walk and loose fists pumping when
  you run, as you would looking down in real life.
- **The view opens up when looking down,** up to 20° wider, the way your eyes take in your
  feet and hands below where you point them. It narrows back as you look up.
- **The eyes turn about the neck:** looking down they drop slightly and come forward over the
  chest. The upper body follows the look much less than before.
- **Idle fidgets end in first person,** so a hand no longer comes up into the view on its own.
- **Carried things hang at your side** (a drink, food) instead of floating in front. Sips,
  bites and drugs still come up to the mouth.
- **The phone:** taking it out drops your eyes to it, and it is held a little higher and
  nearer the middle so you can read it. The mouse stays free throughout.
- **Seated, leaning or driving,** the view turns at most about 100° either way, so you can
  no longer look back into your own backpack.

**Hands (`src/player/model.js`)**
- **Slimmer hands with four separate fingers,** each with two joints, rounded tips and painted
  nails, and a slimmer thumb. The old one-piece paddle hand is gone.
- **The fingers move:** loosely curled at rest, curling a little on the forward swing, closed
  into a loose fist when running, gripping the umbrella, the board, the steering wheel, a
  drink or the phone, open when waving, and resting on the knees when sitting.

**More natural movement (`src/player/anim.js`)**
- **No more foot sliding:** stride length now matches walking and running speed. Planted feet
  slip 8 mm/s on average when walking (was several cm/s).
- **A smooth hip rise and fall** through each step (0.77–0.84 m), worked out from where both
  feet can actually reach, instead of a jolt at every heel strike. The swing foot takes
  weight gradually as it lands.
- **Arms with follow-through:** the forearm lags the upper arm and the wrist lags the
  forearm, and the forward swing comes slightly across the body. The idle fingers shift a
  little now and then.

### Testing
- **Before and after** side, front and first-person views at the same spot, same time and
  same camera; she now appears about 9% smaller next to the same doors, benches and people.
- **Foot slip and hip height** measured frame by frame over two seconds: walking 0.008 m/s on
  average (max 0.022), running 0.033 m/s; the walking hip curve is a smooth wave with no
  single-frame drop.
- **Tracking shots** (16 frames from the side, plus front and idle): heel strike, toe-off,
  trailing forearm, hip sway, the idle weight shift and a hair-tuck fidget.
- **First person:** level, looking down at 35°, 60° and 75°, walking, running, holding a
  drink, sipping, using the phone, smoking, under the umbrella, on the board and in the car.
  The FOV goes back to the setting in third person.
- **Every interaction at the new size,** with screenshots and measurements:
  - **bench:** hips 6 cm above the seat, feet on the floor;
  - **ground sit, squat, wave, dance, selfie:** all checked;
  - **leaning on a wall:** back against it, all three variants;
  - **railing:** hands 1.12 m above the feet on a 1.09 m rail, 2–5 cm from the bar;
  - **car:** both hands on the rim in first person;
  - **skateboard:** carrying, mounting, riding, getting off;
  - **umbrella, phone, cigarette and drink:** held in the hand in third and first person.

### Changed files
- `src/player/ik.js`, `src/player/model.js`, `src/player/anim.js`, `src/player/player.js`.
- `src/player/items.js`, `src/player/gear.js`, `src/player/board.js`,
  `src/player/skate.js`, `src/main.js`.
- `version.json`, `docs/DEVLOG.md`.

### Limitations
- **The board and props shrank with her.** The skateboard, umbrella, phone and bag scale with
  her body, so the deck is now about 0.71 m long, the size of a small street deck.
- **Fingers move together.** Each hand curls as a whole (two joints per finger), so there is
  no pointing or thumbs-up.
- **Carried items are out of view at a level look.** A drink or food at your side only shows
  when you look down, as in life.
- **The seated view limit** also applies on train and bus seats.

## v0.18.0: selection wheels, a new map, a simpler HUD, mouse-only look

### What changed

**Selection wheels instead of a key per action (`src/ui/wheel.js`)**
- **Five wheels, one key each:** Tab items (phone, cigarette, drink, food, headphones, put
  away), G drugs, B misc (skateboard, umbrella auto / open / shut, camera), Z emotes, T world
  (skip an hour, weather, photo mode, map).
- **Hold, point, let go.** The mouse (or the right stick) moves a pointer instead of the camera
  while a wheel is open; walking goes on. A tap repeats the last pick (B still pulls the board
  out); the drugs and world wheels stay open after a tap so they can be clicked.
- **Inside a wheel:** Q / E or the scroll wheel switch wheels, 1–9 pick directly, Esc closes.
  Slices show the current state (phone out, which umbrella mode, how many drinks are left) and
  are greyed out with a reason when they cannot be used, for example while driving.
- **The drugs wheel** lists the stash with counts and category colours; its centre shows what the
  drug is, how soon it comes on, how long it lasts on the game clock, and whether it is active.
- **Removed single keys:** 1–6 emotes, 7 phone, 8 smoke, 9 drink, 0 food, G put away, N
  headphones, J / K drugs, U umbrella, R weather, P photo mode. V (camera), E (use), M (map),
  H (hints) and Esc stay. Gamepad: B misc, d-pad left items, d-pad right drugs, R3 emotes.

**A new map (`src/ui/map.js`)**
- **A clean base** (land, water, streets, blocks, buildings, rail lines in their colours,
  dashed subways) with **places drawn live on top**: stations, landmarks, clubs, bars, game
  centres, convenience stores, cafés, restaurants, shops, laundries, bus stops and area names.
- **Interchanges are one marker,** ringed in the colours of every line that calls there.
- **Decluttering by zoom:** far out only stations, landmarks and clubs; then dots; then badges
  with icons; labels only where they fit, with stations and the picked place first.
- **Sidebar:** search (places, stations, areas), layer switches with counts (saved), and a card
  for the picked place: kind, area, distance, lines, the next departures, Travel here, Set
  waypoint.
- **Mouse:** click for details, double-click to travel (to the door of a venue), right-click for
  a waypoint; zoom follows the cursor; zoom and centre buttons; a scale bar.
- **Waypoint:** a pin and a dashed line on the map, a pin or rim arrow on the minimap, and the
  name and distance above it; it clears on arrival.

**A simpler HUD and menus (`game/index.html`, `src/ui/hud.js`)**
- **One look throughout:** dark glass panels, one accent colour, small key caps, line icons
  (`src/ui/icons.js`).
- **One key-hint line** in the corner that follows what you are doing (on foot, on the board,
  driving, riding); H hides it, and so does a setting.
- **The stash strip, the big help box and the driving key line are gone;** the speedometer is
  one compact row, the prompt a small pill.
- **Pause menu** with icons, **settings in tabs** (Graphics, World, Controls & sound), a
  **controls page** grouped into Moving, Wheels, Skateboard, Driving and Map, and a compact
  key grid on the start screen.

**Mouse look without dragging (`src/player/player.js`, `macos/player/main.c`)**
- **The Mac player captures the mouse itself:** the cursor is hidden and held, and every
  movement turns the camera, with no button pressed. The menus, the map and switching to
  another app give the cursor back.
- **In a browser,** pointer lock; if it is refused, every mouse movement over the game turns the
  camera (the cursor is hidden) and holding it at the window's edge keeps turning. The old
  click-and-drag look is gone.
- **No right-click menu** (the system's Reload and Inspect items) anywhere: blocked in the page
  and emptied in the Mac player.

### Testing
- **Wheels, driven frame by frame:** every wheel opened by holding its key, pointed at and
  picked on release (phone out, MDMA taken from a tap-opened drugs wheel by click, umbrella set
  to open, dance, weather changed). Tab, Q / E and scroll switching, 1–9, Esc, and the car
  (slices disabled, the camera frozen while open) all checked.
- **Wheels through the real loop:** Playwright key presses and mouse moves on the running game:
  hold Tab, move up, release (phone out, camera did not turn, focus stayed on the page); tap T
  and press 1 (an hour later); tap Z (wave).
- **Map:** 2,163 places in 12 layers; Shibuya's Loop and Kaigan stations merged with both lines
  and their departures; search ranks "bar" to bars and "shim" to Shimokitazawa; layers, card,
  waypoint and minimap arrow checked at five zoom levels, with screenshots.
- **Mouse look in three set-ups:** the native bridge (a 300 px move turns the camera by exactly
  300 × sensitivity; Esc sends unlock), browser pointer lock (granted on click), and the
  fallback with pointer lock removed (plain mouse moves turn the camera, cursor hidden). The
  context menu event is cancelled on the game and on the HUD in all three.
- **The Mac player** builds for x86_64 and arm64 with the new calls. It cannot run here, so
  the native capture is tested only through its JavaScript side.

### Changed files
- New: `src/ui/wheel.js`, `src/ui/map.js`, `src/ui/icons.js`.
- `src/ui/hud.js` (rewritten), `game/index.html` (rewritten), `src/main.js`,
  `src/player/player.js`, `src/world/traffic/system.js`, `src/subs/system.js`,
  `src/player/items.js`, `src/player/subuse.js`, `src/player/anim.js`.
- `macos/player/main.c`, `macos/player/stubs/libobjc.tbd`, the rebuilt player binary.
- `README.md`, `version.json`, `docs/DEVLOG.md`.

### Limitations
- The Mac player's mouse capture compiles but has not run on a Mac here. If it fails, the game
  falls back to the browser behaviour described above.
- Map draw time with every layer on was 7–8 ms per frame in software rendering; it is only drawn
  while the map is open.
- The wheels have no slow motion; the world keeps moving while one is open.

## v0.17.0: drugs — real substances, how they are taken, and how the city looks, sounds and moves on them

### What changed

**Real drugs, modelled on the real thing (`src/subs/defs.js`)**
- **Nine drugs in the bag,** each with its usual way of being taken, its onset, peak and duration on the
  game clock (a game hour is a real minute), and the character of its effects:

  | Drug | Taken | Comes on | Lasts | What it does |
  |---|---|---|---|---|
  | Kretek (clove cigarettes) | smoked, a dose per drag | at once | ~50 min | a warm nicotine rush, a slight sway |
  | Nicotine gum | chewed | ~15 min | ~1 h | barely anything; a little stamina |
  | Joint (cannabis) | smoked, a dose per drag | minutes | ~3 h | warm colour, soft halos, slow camera, a lazier walk |
  | Amphetamine | a tablet from a foil strip | ~45 min | ~6 h | crisp and sharp, a heartbeat, faster, then a comedown |
  | Cocaine | a bump from a screw-top vial | 2–5 min | ~1 h | hard, bright and fast, a racing heart and a whine, a comedown |
  | MDMA | a pill from a zip bag | ~45 min | ~5 h | warm pink glow, lights pulsing to the music, a clenched jaw, a comedown |
  | LSD | a blotter tab on the tongue | ~45 min | ~10 h | colour flowing through the city, breathing walls, trails, shimmering sound |
  | Magic mushrooms | a handful, chewed | ~30 min | ~5 h | green, earthy, melting and breathing, muffled and dreamy |
  | Ketamine | a bump from an amber vial | ~5 min | ~75 min | dark, numb, detached: tunnel vision, double images, heavy slow steps |
- **Doses are abstract** (a drag, a tablet, a tab, a pill, a bump): there are no amounts and no
  way of getting them outside the game's counters.
- **A comedown** (low, grey, heavy legs) follows amphetamine, cocaine and MDMA when they begin
  to fade.
- **Tolerance:** each dose of the same drug is weaker for a while. LSD and mushrooms share it,
  and so do amphetamine and cocaine, and the three kinds of nicotine.

**An effect stack, not one controller (`src/subs/effects.js`, `src/subs/system.js`)**
- **Every dose is its own wave,** with a delay, a rise, a sustain (some with slow swells) and a
  fade, smooth or with a long tail. Strengths ease toward the envelope, so nothing ever
  switches on or off at once.
- **Waves of one drug add up with diminishing returns,** up to that drug's cap.
- **Different drugs blend per parameter:** some add, some take the strongest, some average by
  priority, colours mix by weight.
- **Overlaps are stronger:** a synergy of up to 1.6× for the combinations that build on each
  other (LSD and mushrooms, MDMA and LSD, a joint with anything psychedelic).
- **Hard limits keep it usable:**
  - every parameter has a ceiling;
  - groups of distortions share a cap (warps, blurs, patterns, camera motion, glare, neon);
  - movement changes stay within ±20 %.
- **Phase notes** ("coming on", "strong", "fading") appear as the usual HUD notes.
- **The time skip (<kbd>T</kbd>)** moves every effect on by an hour and starts a comedown that
  would have begun in the skipped time, as far along as it would be.

**Seeing the city differently (`src/gfx/perception.js`, `src/gfx/render.js`, `src/gfx/materials.js`, `src/gfx/screens.js`)**
- **One pass, no extra screens:** the perception effects sit in the existing colour-grade
  pass, with these effects, each used by different drugs:
  - colour: saturation, hue shifts and flowing hue;
  - contrast and sharpening;
  - chromatic aberration, prisms, edge glow;
  - warps, drips, swirl, breathing, kaleidoscope, fractal and cell patterns;
  - ghosting and double images, a tunnel, blur, jitter, pulse.
- **Trails** use a half-resolution history pass that exists only while something needs it.
- **A highlight roll-off** keeps a night street from washing out to white under heavy bloom.
- **The world itself, through shared uniforms** (never changed for good, never saved):
  - neon brightness and halos around lights;
  - hue drifting across buildings and signs, and walls that breathe;
  - lights pulsing with the music (MDMA);
  - reflections in wet streets;
  - fog tint and density.
- **The camera:** field of view, breathing zoom, lag, sway, roll and shake. All of it is
  restored after every frame, so the real camera never drifts.
- **Bloom** strength and threshold change within bounds and are put back each frame.

**Hearing it (`src/audio/perception.js`, `src/audio/audio.js`)**
- **A processing chain over the whole mix,** built only while something is audible and torn
  down 4 s after it stops:
  - muffling, thinning, drive, distance;
  - pitch, vibrato, tremolo;
  - stereo width, auto-pan;
  - delay with feedback, reverb.
- **It crossfades with the dry mix** at equal power, so it is never louder or quieter as it
  comes in.
- **Sound layers of their own:**
  - a heartbeat (stimulants, MDMA);
  - a high whine (cocaine);
  - a shimmer (LSD);
  - an earthy hum (mushrooms);
  - a hollow drone (ketamine).
- **Ambience swells and recedes;** MDMA follows the music.

**Moving on it (`src/player/player.js`, `src/player/anim.js`)**
- **Speed, acceleration and turning** scale with the effects:
  - faster on stimulants;
  - slower and heavier on ketamine, mushrooms, a joint or a comedown.
- **Ketamine** adds a short input lag.
- **Stamina** drains faster on stimulants and recovers faster when relaxed.
- **The jaw clenches and grinds on MDMA,** and chews after gum.
- **Physics and controls are unchanged;** only the targets they aim for move.

**Taking them (`src/player/subuse.js`, `src/player/subprops.js`, `src/player/gear.js`, `src/player/items.js`, `src/audio/player.js`)**
- **Each method has its own animation,** in third and first person:
  - **a tablet:** pressed out of the foil, to the lips, swallowed;
  - **a pill from the zip bag:** the bag opened and its corner tipped to the lips;
  - **a tab:** torn off the sheet and laid on the tongue;
  - **mushrooms:** the pouch opened, a handful bitten and chewed, a grimace;
  - **a bump:** the vial's cap off, held upright to a nostril, a sharp sniff, the head back,
    the cap back on;
  - **gum:** a piece slid out of the pack and chewed.
- **Smoked drugs** go through the cigarette system, a dose with each drag; kretek crackles.
- **The other hand helps,** the head moves, and the sounds follow the motion (zip, foil, tear,
  rustle, cap, sniff, swallow, bite, chew).
- **The dose lands at the right moment.** Running off before it puts everything back in the
  bag with nothing taken.
- **Rules:** not while running; not with the hands full.

**Getting and choosing them (`src/world/interiors/layouts.js`, `src/world/interiors/manager.js`, `src/ui/hud.js`, `game/index.html`)**
- **<kbd>J</kbd> picks from the stash, <kbd>K</kbd> takes it.** A strip at the bottom shows
  the bag's contents, the selection and a line about it.
- **Counters sell them:**
  - konbini: kretek and nicotine gum;
  - vintage shops: joints and mushrooms;
  - bars: kretek, joints, amphetamine;
  - clubs: MDMA, cocaine, ketamine and LSD.
- **Prices are shown** (yen); up to three packs of each can be carried.
- **Active effects** are listed under the clock with a category colour, their phase and a
  strength bar.
- **The HUD itself drifts a little** on the heavier ones.

**Nothing of this is saved.** A reload starts sober with the usual stash; the save still holds
only position, venue, time, weather and car.

### Testing
- **Effect stack (Node):** for every drug:
  - its peak and its end match its definition to within a second;
  - the phases run onset → peak → fade → end, and the comedown follows where it should;
  - everything goes back to neutral.
- **Stack limits and blending:**
  - six drugs at once stay under every parameter's ceiling, with synergy at its 1.6 cap;
  - cross tolerance: LSD after mushrooms peaks at 0.68 instead of 1.0;
  - a re-dose never moves the strength more than 0.0065 in a frame;
  - smoking a joint drag by drag builds to 1.11 within its cap.
- **Time skip:**
  - skipping past a fade starts the comedown at the right point;
  - skipping straight after a dose still starts it;
  - skipping through MDMA gives exactly one comedown.
- **Visuals (browser, night street):** each drug at its peak, four combinations, rain, day and
  a storm.
  - Each looks distinct.
  - Dark areas stay dark under the heaviest combination.
  - Field of view and fog are back to normal after every frame.
- **Consumption:** every animation in third and first person, with its sound sequence:
  - tablet: zip, foil, swallow, zip;
  - bump: zip, cap, sniff, cap, zip;
  - zip bag: zip, rustle, swallow, zip;
  - mushrooms: rustle, bite, chew;
  - smoking a joint doses per drag and is put out with <kbd>8</kbd>.
- **Positions measured against the face:** the vial's mouth ends at a nostril, held upright,
  and a tablet ends at the lips, with the hand below the eyes.
- **Rules and stock:** refusals while running and with full hands; aborting before the dose
  keeps the stash; <kbd>J</kbd> cycles; an empty drug leaves the strip; buying works at all four
  counter kinds (207 konbini, 140 vintage shops, 476 bars, 26 clubs).
- **Movement:**

  | State | Walk (m/s) | Run (m/s) |
  |---|---|---|
  | Sober | 1.90 | 6.20 |
  | Cocaine | 2.24 | 7.32 |
  | Ketamine | 1.56 | 5.08 |
  | Joint | 1.75 | 5.70 |
  | Comedown | 1.71 | 5.58 |

  - Ketamine's input lag shows: 1.07 m/s after 0.25 s, against 1.82 sober.
  - Once everything has worn off, movement is identical to sober.
- **Restoration:** after a heavy evening runs out, everything is back:
  - no effects, the audio chain torn down, its layers stopped, the dry mix at 1;
  - the trail history freed and the trail pass off;
  - the HUD cleared;
  - bloom 0.34/1.0, field of view 62, fog at its base.
- **Audio (offline render):** each drug's sound is distinct in brightness, pitch, stereo
  width, pulse and reverb:
  - ketamine: 931 Hz centroid, −9 % pitch;
  - cocaine: +4.6 % pitch;
  - mushrooms: a strong slow pulse.
- **Audio fix found by that test:** a mono signal reaching the stereo-width stage left the
  right channel silent. It is now upmixed first, and left and right are balanced.
- **Performance and memory (software renderer in the test browser):**
  - CPU time for a frame: ~14 ms sober, 14–16 ms with effects;
  - the JS heap and shader programs stay flat across repeated cycles.
- **Saves:** the save keys are unchanged; a reload is sober with the default stash.
- **The build** launches with no errors.

### Changed files
- **New:**
  - `src/subs/defs.js`, `src/subs/effects.js`, `src/subs/system.js`;
  - `src/gfx/perception.js`, `src/audio/perception.js`;
  - `src/player/subuse.js`, `src/player/subprops.js`.
- **Changed:**
  - `src/main.js`, `src/gfx/render.js`, `src/gfx/materials.js`, `src/gfx/screens.js`;
  - `src/audio/audio.js`, `src/audio/player.js`;
  - `src/player/player.js`, `src/player/anim.js`, `src/player/items.js`, `src/player/gear.js`,
    `src/player/props.js`;
  - `src/ui/hud.js`;
  - `src/world/interiors/layouts.js`, `src/world/interiors/manager.js`;
  - `game/index.html`.
- **Rebuilt:** `game/game.js`, `game/version.js`, from `version.json`.

### Limitations
- **The game now depicts real, named illegal drugs and their use.** That matters for where it
  is shared and for any age rating.
- **The stash and any active effect are not saved;** a reload is always sober.
- **Prices are shown but there is no money:** buying is limited only by the three-pack cap.
- **In first person a bump is mostly out of view:** the hand at the nose sits just under the
  camera, as it would.
- **Frame rate could not be measured** in the test browser (software WebGL at under 1 fps).
  The CPU time per frame rose by about 10–15 % with effects active.
- **Screenshots taken in a tight loop** make the test browser's memory balloon. The same
  happens on v0.16.1, so it is a test-harness effect, not the game.

## v0.16.1: skateboarding without the game layer

### What changed

**No score, no meter, no falling off (`src/player/skate.js`, `src/ui/hud.js`, `game/index.html`)**
- **The trick line is gone:** no combo text, no points, no "Bail" over the board.
- **The balance meter is gone,** and the balance it measured with it:
  - a manual lasts while <kbd>C</kbd> is held, until the board slows to a walk;
  - a grind runs until <kbd>Space</kbd> hops off, the line ends or the board stalls;
  - <kbd>A</kbd> and <kbd>D</kbd> no longer do anything on a rail.
- **Bails are gone.** The rider stays on the board, and the physics answer instead:
  - **A wall:** the board stops against it with a knock, or scrapes along it at an angle.
  - **A kerb at speed:** the wheels knock up onto it and lose more of the speed.
  - **Stairs going up:** a wall. **Going down:** she rolls down them, with a knock on each
    step.
  - **A flip still turning at touchdown:** it finishes quickly under her feet.
  - **A big drop:** the landing takes more of the speed.
  - **Something in the way on a rail:** she drops off the side.
- **No loose board:** with no falls, the board never rolls away on its own. The "Pick up
  skateboard" prompt, the pickup animation, the fall pose and the stumble went with it
  (`src/player/board.js`, `src/player/anim.js`, `src/player/player.js`,
  `src/world/street.js`).
- **On a rail or a manual** the body still sways a little; it is only animation now.
- **Sounds:** the bail and loose-board sounds are gone (`src/audio/player.js`); the wall
  knock stays.

### Testing
- **HUD:** the trick line and balance meter no longer exist in the page.
- **Flips and manuals:**
  - a kickflip pressed late in an ollie lands without a fall and the flip finishes;
  - a manual held for 2.5 s stays up, and ends when <kbd>C</kbd> is let go.
- **Walls:** riding into a wall at 7.5 m/s stops the board with the rider still on; she
  pushes away again to 4.7 m/s.
- **Grinds:** a 50-50 on a guardrail with no input runs to the end and rolls away.
- **The build** launches with no errors.

### Changed files
- `src/player/skate.js`, `src/player/board.js`, `src/player/anim.js`, `src/player/player.js`
- `src/world/street.js`, `src/ui/hud.js`, `src/audio/player.js`
- `game/index.html` (the trick line, the balance meter and their styles removed; controls
  text updated)

### Limitations
- Nothing stops her at a wall except the wall: there is no stumble or jolt in the body when
  the board stops dead.

## v0.16.0: a body in the city — movement, skateboarding, everyday items, street interactions

### What changed

**Movement with weight (`src/player/anim.js`, `src/player/player.js`)**
- **Starts and stops:** the body leans into a start and rocks back on a stop (weight transfer
  from the change in speed), instead of sliding between poses.
- **Breathing:** after a sprint she breathes harder for a while; it shows in the chest and
  shoulders when she stops.
- **Jumps:**
  - From a standstill, a short 0.09 s crouch comes before the take-off.
  - From a walk or a run the jump leaves at once, with no delay.
- **Landings:**
  - Hard landings (falling faster than 10.5 m/s) bend the knees deeper.
  - Control comes back slowly for a third of a second.
  - The landing thump now plays. It never did before: the flag was cleared before the audio
    read it.
- **Sitting down and standing up:** the body eases between the walking spot and the seat
  (root shift) rather than snapping onto it.
- **Turning on the spot:** auto-walks (to a bench, a machine, a board) turn her round before
  she steps off.

**Skateboarding in the city (`src/player/skate.js` new, `src/player/board.js`)**
- **Physics:**
  - Momentum with pushes, rolling resistance and air drag.
  - Downhill slopes speed the board up, uphill slows it.
  - Carving gets wider with speed.
  - The board moves in 10 cm sub-steps against the city's collision.
- **Controls:**
  - <kbd>W</kbd> pushes and steers; <kbd>Shift</kbd> pushes up to a faster cruise.
  - <kbd>S</kbd> drags the back foot. Above 4.5 m/s it turns into a powerslide: the board
    goes sideways and the speed scrubs off fast.
- **Ollies and flip tricks:**
  - <kbd>Space</kbd> ollies.
  - In the air: <kbd>Q</kbd> kickflip, <kbd>X</kbd> heelflip, <kbd>F</kbd> shove-it.
  - A trick lands only if it has nearly finished turning when the wheels touch down.
- **Manuals:** hold <kbd>C</kbd> while rolling or as you land. The balance meter drifts;
  <kbd>W</kbd> and <kbd>S</kbd> hold it level. Lose it and the nose or tail touches down.
- **Grinds:**
  - Come down onto something and the board locks on: guardrails, thin railings, ledges and
    low walls, bench edges, kerb edges.
  - Hold <kbd>C</kbd> for a 5-0 or <kbd>F</kbd> for a boardslide; a plain landing gives a
    50-50.
  - <kbd>A</kbd> and <kbd>D</kbd> keep the balance.
  - <kbd>Space</kbd> pops off; otherwise she rolls off the end, or drops off the side if
    the board stalls.
  - Guardrails are now marked as grindable (`src/world/world.js`).
- **Kerbs, steps and ramps:**
  - Rolling slowly up a kerb pops the front wheels over it.
  - Hitting a kerb fast trips her.
  - Stairs trip her, and walls take speed off or slam her.
  - Rolling off a ledge or down a ramp carries her through the air.
- **Combos:** tricks, manuals and grinds chain into a combo line with points over the
  board (`#trick`). A bail shows "Bail" in red and loses the combo.
- **Bails:**
  - A trip means she stumbles on running.
  - A slam (a wall, balance lost on a rail, a botched trick or landing) puts her on the
    ground for a moment, sat back on her hands. A wall slam knocks her back off it.
  - The board rolls on by itself, bounces off walls, and comes to rest upright or upside
    down.
  - <kbd>B</kbd> or <kbd>E</kbd> walks her over to pick it up, then she gets back on.
  - A board left more than 40 m behind, or when she goes indoors, goes back on her bag.
- **No skating indoors or on trains.** Rolling in through a door steps her off.
- **The camera:** it swings round behind the board when the mouse is left alone. The
  character turns sideways for slides and boardslides.

**Everyday items (`src/player/items.js` new, `src/player/itemprops.js` new)**
- **Each item has its own animation:**
  - **Drinks:** cans click open with a finger; bottles are twisted open. Each sip tilts
    the head back. Empties are crushed (cans) or recapped (bottles).
  - **Rice balls and buns** are unwrapped with both hands before the first bite. Each bite
    takes the food away a piece at a time, then she chews.
  - **Headphones** come out of the bag to go on the head, and the city goes muffled under
    lo-fi music (`src/audio/music.js`).
- **Nine generic drinks and five foods,** each with its own colours and label. There are no
  real brands.
- **<kbd>9</kbd> and <kbd>0</kbd>:** the first press takes a drink or food out of the bag;
  pressing again sips or bites.
- **<kbd>G</kbd>** puts away whatever is held. <kbd>N</kbd> toggles the headphones.
- **Context rules:**
  - Drinks can be had while standing, walking or sitting, but not while running.
  - Food only standing still or sitting ("Eating on the move is frowned upon here"), and
    never on a train.
  - Only one thing in the hands at a time; an empty has to go in a bin or the bag first.
- **Overlaps:**
  - Emotes, the phone and the cigarette wait while an item is held.
  - The cigarette doesn't drag while she sips.
  - The umbrella stays up in the other hand.
  - Getting on the board or into a car puts things away first.
- **Buying:**
  - Konbini "Buy a snack" now sells food into the bag (up to 6 items).
  - Street vending machines sell drinks.

**Street interactions (`src/world/street.js` new)**
- **Contextual <kbd>E</kbd> prompts outdoors:**
  - "Sit on the bench" (the same benches the people use, with seats reserved);
  - "Sit on the ledge";
  - "Lean on the wall" (after standing still by one for a moment);
  - "Rest on the railing";
  - "Buy a drink (¥130)";
  - "Throw away the can";
  - "Pick up skateboard".
- **Walking up:** she walks up to the right spot and turns before acting.
- **The vending machine:** she puts in coins and presses a button; the can drops with a
  clunk and she bends to the tray.
- **Leaving:** any movement key leaves a lean or a railing. On a bench, movement stands her
  up.
- **Seated:** emotes are off while seated; she can still eat, drink or use the phone. The
  camera swings round so the wall or bench doesn't hide her.
- **Vending machine colliders** now fit the machines (`src/world/props.js`).
- **Benches over a chunk edge (`src/world/npc/system.js`):** a bench standing a few metres
  past its own chunk's edge was missed by the bench lookup. The people never sat on it and
  it offered no prompt. The lookup now searches one cell further. The street's
  vending-machine and bin lookup does the same.

**Player audio (`src/audio/player.js` new)**
- **Footsteps** change with the surface: asphalt, paving, stone, metal, wood or vinyl floors,
  grass, sand, puddles.
- **Board sounds:**
  - wheel roll and rumble by speed and surface, with clicks over pavement joints;
  - push scuffs, the ollie pop, landings, kerb bumps;
  - metal and concrete grind loops, the powerslide scrape;
  - the board clattering away in a bail, and picking it up.
- **Item sounds:** can tabs, bottle caps, gulps, wrappers, bites and chewing, crushing,
  the bin, coins and the vending machine.

### Testing
- **Movement**, scripted on simulated time:
  - start lean +0.028 and stop lean −0.028;
  - the standing jump crouches, then leaves the ground (0.72 m high);
  - a hard landing at −12 m/s triggers the slow recovery;
  - run 6.2 m/s, sprint 9 m/s.
- **Items:**
  - take, open, sip, stow; unwrap and bite; headphones on;
  - "Not while running", "Your hands are full" and "Eating on the move" refusals;
  - emotes refused with hands full;
  - drinking under an open umbrella;
  - eating inside a konbini.
- **Skateboard:**
  - push to 4.3 m/s;
  - ollie and kickflip land as "Ollie + Kickflip";
  - manual;
  - powerslide (board turned 90°);
  - 50-50 on a guardrail for 3 s with balance correction, ending in a clean roll-away;
  - a forced wall slam shows the fall pose and the board rolling off;
  - pickup and remount;
  - riding in first person (3.5 m/s, camera at eye height).
- **Street interactions:**
  - bench (prompt, walk-up, seat reserved, eating seated, standing up);
  - vending machine (prompt, sequence, clunk, drink in hand);
  - wall lean and leaving it;
  - railing rest;
  - audit of the 15 loaded benches: all reachable at the right height;
  - a raised bench over a chunk edge, missing before the lookup fix, now offers the prompt
    and she sits on it.
- **Existing controls:**
  - phone, cigarette, emotes and the umbrella in rain;
  - first-person toggle;
  - entering and leaving a parked car with a drink in hand (it is stowed first);
  - walking into a konbini.
  - The build launches with no page errors.

### Changed files
- New:
  - `src/player/skate.js`, `src/player/items.js`, `src/player/itemprops.js`;
  - `src/world/street.js`, `src/audio/player.js`.
- Changed:
  - `src/player/anim.js`, `src/player/player.js`, `src/player/board.js`,
    `src/player/gear.js`, `src/player/ik.js`;
  - `src/main.js`, `src/ui/hud.js`;
  - `src/audio/audio.js`, `src/audio/music.js`;
  - `src/world/collision.js`, `src/world/world.js`, `src/world/props.js`,
    `src/world/npc/system.js`;
  - `src/world/interiors/layouts.js`, `src/world/interiors/manager.js`;
  - `game/index.html` (controls, trick line and balance meter).

### Limitations
- **The animation is procedural, not motion-captured.** Tricks are short and readable rather
  than accurate to real flip mechanics.
- **The skateboard:**
  - There are no purpose-built skate ramps: the board rides the city's own slopes, ramps
    and drops.
  - Grinds lock on automatically when the board comes down close to a line; there is no
    separate grind button.
  - Kerb grinds need a clear step of 8–30 cm.
- **Gamepad:** tricks and the manual are on the gamepad, but items (9, 0, G, N) are
  keyboard-only. D-pad down also toggles cruise control while driving.
- **Indoor seats** still use the interior system's own sitting; the new street prompts are
  outdoors only.
- **First person:** a bottle brought up to drink fills the bottom of the view.
- **Audio** was checked for errors in the test runs, not by listening.

## v0.15.1: collision fixes

### What changed

**The player's parked car is solid to the traffic (`src/world/traffic/system.js`)**
- AI cars used to see the player's parked car only as a kerb-side obstacle on straight
  stretches, so anything parked in a lane, across the road, in a junction or on a bend was
  driven through.
- Now the parked car is an obstacle along its whole length, wherever it was left:
  - a car that would touch it stops and, after a few seconds, honks;
  - when it is parked at the kerb, traffic steers round it as round any parked car.
- **Steering round parked cars near junctions:**
  - The offset now carries on through the junction instead of starting at the edge of the
    next stretch of road. Before, a car parked just past a junction made the passing car's
    rear jump sideways.
  - The stop check now tests where the body will actually be, between its axles.
  - The closest kerb-side pass went from 0.06 m to 0.28 m.
- Restoring a saved parked car rebuilds the lane obstacles round it.

**People and animals are solid (`src/world/collision.js`, `src/player/player.js`,
`src/world/traffic/drive.js`)**
- **A new body layer in the collision world:** people and animals within 70 m of the player
  are round bodies.
  - The player on foot and the car the player drives collide with them.
  - Cats are lower than the step height but cannot be stepped over.
  - Nobody stands on a body, and the camera ignores them.
- **Walking into someone:** the player stops against them and no longer walks through people,
  cats or dogs.
- **Driving into someone:** the car stops against them with a dull knock (`src/audio/cars.js`).
  This is a bump, not a crash:
  - a person jumps out of the way, or gasps if seated;
  - a cat or dog bolts with a meow or a bark.

**People keep out of the way (`src/world/npc/system.js`)**
- People treat animals and the player's car (parked or driven) as obstacles:
  - they slow, wait or step round them on the pavement;
  - they no longer choose a shop-front stop on top of a sleeping cat;
  - waiting at a crossing, someone blocked by one moves to another line after 1.2 s.
- They now jump aside from the player's car at walking pace (0.6 m/s instead of 2.5 m/s).

**Animals walk round people (`src/world/wildlife/system.js`)**
- Cats and dogs walking somewhere steer round the player, people and other animals.
  - They turn aside by about 40° or 80°, toward the side away from whoever is in the way.
  - With no room, they stand and wait, and give up after 3.5 s.
- **Cats and passers-by:**
  - cats get out from under the feet of people walking by;
  - sleeping cats wake when someone passes close;
  - cats only purr for the player.

**Hitboxes for street furniture and clutter (`src/world/props.js`, `props2.js`,
`vehicles.js`, `clutter.js`, `world.js`, `roof.js`, `buildings.js`, `specials.js`, `kit.js`)**
- **Bicycles:** a collider the full length of the bike on every bicycle. Before, only
  clutter bicycles had one, and it was a 0.6 m square.
- **Scooters:** a collider along their full length.
- **On the street:**
  - all four street-lamp styles;
  - bollards, delineators and traffic mirrors;
  - nobori flags and sign poles;
  - benches, bins and plant pots;
  - postboxes and traffic cones;
  - the sign pole by fire hydrants;
  - bus stop posts, sign poles and side glass;
  - ground-level AC units;
  - bags, stools, crates, drums and boxes in the passages;
  - playground swing frames.
- **Building fronts:**
  - shop doorsteps;
  - izakaya beer crates and standing signs;
  - apartment wall mailboxes;
  - car park sign poles and pay machines;
  - garden and field fences.
- **On the roofs:** antenna masts, satellite dishes, laundry poles, drains, water-tank legs,
  and the ladders of huts and tanks.
- **Bushes and shrubs:** a soft core you cannot walk through or stand on.
- **Duplicates removed:** lamps, mirrors, bicycles, pots, AC units and park benches each had
  a second collider in places. Each now has one.
- **Measured:** body-height geometry with no collider within 40 m of the neon test point
  (−592, 228) went from 204 cells to 47. The rest is above head height or decorative.

### Testing
- **Collider audit (headless):** every visible surface 0.35–1.5 m above the ground with no
  collider, grouped by the code that built it.
  - At the neon test point: 204 uncovered cells before, 47 after.
  - Seven more districts were checked at a 55 m radius. What remains is listed under
    Limitations.
- **People, animals and a walking player together (headless, 90–150 s per run):**
  - **Where:** residential, alternative, shotengai (noon and evening), old town (night) and
    neon (night). The player kept walking at the nearest animal.
  - **First runs:** people walked over sleeping cats and stopped on top of them, up to 45
    samples a run. There were two causes:
    - bodies only reached 40 m;
    - shop-front stops did not check for animals.
  - **After both fixes:** no overlaps of animal and player, animal and person, or two animals.
- **Wildlife (headless, residential, 150 s):** no cat, dog or bird floating, sunk or inside
  anything.
- **People (headless, 45 s each, neon, shotengai and entertainment):**
  - nobody inside geometry;
  - 0–2 overlapping pairs;
  - no crossing on red;
  - the 2 people floating in the entertainment run float in v0.15.0 too.
- **The parked car (headless, the game's own traffic code, 60–90 s each):**
  - **Where:** two places (neon and entertainment), with the car parked three ways: at the
    kerb, in the middle of the lane and across the road.
  - **Contacts:** no AI car touched it in any run.
  - **Parked in the lane or across it:** the traffic stopped and honked (10–27 horns in
    90 s).
  - **Parked at the kerb:** up to 12 cars squeezed past.
- **Traffic regression (headless, 150 s, two places):** no overlapping cars. The counts of
  stuck cars and red-light entries are identical to v0.15.0.
- **Browser (SwiftShader):** the game loads and starts with no console errors. With the
  simulation stepped by hand:
  - the player placed on a standing person ends up 0.57 m away;
  - walking into a person with W held stops at 0.57 m, the sum of the two radii;
  - driving into a standing person at 3 m/s gives bump events, not crashes; the person
    dodges and the car stops.

### Changed files
- `src/world/collision.js`: the body layer (`addBodyList`, `bodyAt`, `bodyList`,
  `pushBody`). It also keeps bodies and soft colliders out of `groundAt`.
- `src/player/player.js`: the player collides with bodies.
- `src/world/traffic/system.js`:
  - the parked car as an obstacle;
  - offsets carried through junctions (`latOn`);
  - the stop check between the axles;
  - the bump event.
- `src/world/traffic/drive.js`: the driven car collides with bodies and reports bumps.
- `src/audio/cars.js`: the bump sound.
- `src/world/npc/system.js`:
  - people as bodies;
  - animals and the player's car as obstacles (`gatherObst`, `obstNear`);
  - `bumped`.
- `src/world/wildlife/system.js`:
  - animals as bodies;
  - walking round the player and people (`blockedBy`);
  - people as threats;
  - `bumped`.
- `src/world/kit.js`: props can add colliders (`mb.ctx`), and `seg()` returns its collider.
- Colliders for props:
  - `src/world/props.js`, `props2.js` and `vehicles.js`;
  - `src/world/clutter.js` and `world.js`;
  - `src/world/roof.js`, `buildings.js`, `specials.js` and `centralpark.js`.

### Limitations
- **Range:** bodies exist only within 70 m of the player. Further out, people and animals
  can pass through each other.
- **Bodies are simple:** people and animals are round. You stop against them; you cannot
  shove them or knock them over.
- **A blocked road stays blocked:** a car left across a lane makes the traffic wait and
  honk. Cars do not reverse or turn round. A car stuck for 40 s is removed once it is out of
  sight, as before.
- **Fences:** garden and field fences now fully enclose the garden or field, with no gate.
- **Gaps left in the collision:** what has no collider is mostly overhead or decorative:
  - wall and balcony AC units above 1.2 m;
  - balcony laundry, overhead wires and guy wires;
  - tree crowns over walls and slopes;
  - signal controller boxes;
  - the outer leaves of shrubs beyond their soft core;
  - upper corridor railings of apartment blocks.
- **The parked-car test was headless:** it used the game's own traffic code, but the
  software-rendered browser could not run it in real time.

## v0.15.0: people in the streets

### What changed

**A population that fits the place and the hour (`src/world/npc/system.js`)**
- People walk every pavement within 74 m of the camera. Each block side gets a share by its
  length, its district and the hour, through 24-hour curves for 7 profiles: neon, commercial,
  night-time, office, home, work and park.
- **Commercial and neon streets:** dense through the afternoon and evening, browsing shop
  fronts and going into shops, cafés and konbini.
- **Residential streets:** quiet. People come out of and go into the houses' walk-up doors,
  and the streets empty late at night.
- **Entertainment and alternative districts:** busiest after dark, with alternative and dark
  clothing and groups outside the bars, clubs and izakaya.
- **Shopping streets (shotengai):** steady daytime browsing, with many older shoppers.
- **Industrial areas and the port:** a few workers.
- **Parks and waterfronts:** strolling, sitting on benches and the grass, and small
  gatherings. People enter and leave by the paths.
- **Measured** (headless, 45 s after arriving):

  | Place | Hour | People |
  | --- | --- | --- |
  | neon | 13:00 / 21:30 / 03:00 | 72 / 77 / 22 |
  | entertainment | 14:00 / 23:00 | 51 / 107 |
  | shotengai | 11:00 / 21:00 | 78 / 60 |
  | office | 08:30 / 20:00 | 50 / 26 |
  | alternative | 22:00 | 82 |
  | residential | 08:00 / 01:30 | 17 / 2 |
  | harbour | 17:00 | 15 |
  | park | 15:00 | 21 |
  | industrial | 10:00 | 3 |
  | neon in heavy rain | 19:00 | 44 |

- **Caps by graphics preset:** 230 people on ultra, 180 on high, 130 on medium and 80 on low.
  At most 200 are drawn.

**Clothes (`src/world/npc/look.js`, `body.js`)**
- **13 styles**, each a coherent set of garments, combinations, colour palette, patterns,
  hair, hats, bags and accessories:
  - Japanese streetwear, alternative, vintage, Y2K, skate, oversized and dark alternative;
  - contemporary casual;
  - conventional everyday: office wear and suits, school uniforms, older people's clothes,
    work clothes and sportswear.
- **District and hour decide the mix:** suits in the office towers by day; alternative and
  dark looks in the night-time districts; older shoppers on the shotengai.
- **Garments:**
  - 17 tops: tees, oversized tees, shirts, hoodies, knits, jackets, bombers, blazers, coats,
    puffers, track tops, cardigans and more;
  - 13 bottoms: slim, straight, wide, cargo and track trousers, shorts, and four skirts;
  - 5 shoes, 13 hairstyles and 6 hats;
  - bags: backpack, tote, sling, messenger, handbag and shopper;
  - 6 accessories: glasses, sunglasses, a face mask, headphones, a scarf and a chain;
  - in hand: an umbrella, a phone or a skateboard.
- **Patterns:** stripes, checks, plaid, dots, camouflage, chest prints, denim and knit.
- **Bags fit the clothes:** the bags with straps come in three sizes. Each strap follows the
  outside of the top under it, so straps never sink into a thick jacket.
- **No clipping at the waist:** trousers and skirts stay inside the tightest top above its
  hem. A check of every bottom against every top finds no overlap.
- **Rain:** people put on longer clothes and open an umbrella, which replaces a hand-held bag.

**Appearance**
- Each person also gets a presentation, an age (teen to older), a height and build, skin
  tone, hair colour (natural, dyed or grey) and a walking pace and gait.
- **No obvious duplicates nearby:** each new person is the least similar of three
  candidates to everyone already within 30 m.

**Behaviour**
- **Walking:** people walk at their own pace and gait phase, so nobody walks in step. They
  slow behind slower people, pass them, and change lane when the way is blocked.
- **Stopping:**
  - stopping to look at their phone, or to look round;
  - standing at shop fronts and konbini windows;
  - sitting on benches, and on the grass in parks.
- **At crossings:** people wait at the kerb for the green man, in rows, then cross within
  the zebra. They look for cars at unsignalled crossings and lanes. They sidestep someone
  coming the other way.
- **Doors:** people go into and come out of the open venues: shops, restaurants, bars,
  clubs, arcades, konbini, lobbies and walk-ups. An open venue's door opens for them and
  does not close on them (`npcDoor` in the interiors manager).
- **Cars:** a car coming too close makes people jump aside with a gasp.
  - Anyone on a carriageway is in the traffic's pedestrian list, so cars wait for them.
  - The list now merges people and animals.
- **The player:** people step aside for the player, and the player is gently pushed out of
  anyone they walk into.

**Groups**
- **Friends walking together:** 2–4 people. Each member keeps their own place beside or
  behind the others and their own pace, rather than a rigid formation.
- **Gatherings:** groups stand outside konbini, venues and doorways (leaving the doorway
  clear), and in parks.
- **Conversation:** group members take turns to speak, with gestures, looks between them and
  occasional laughter.
- **How often:** groups make up about 30% of people in the night-time districts, about 22%
  on commercial streets and less in residential and industrial areas.

**Navigation (`src/world/npc/nav.js`)**
- **Lanes along each block side:** pavements, or the edge of alleys and lanes where there
  is no pavement.
- **Sampled every 0.5 m** against the collision world, the ground height, the water and
  the curved roads and railways. A sample with no clear neighbour along the side is dropped,
  so there are no gaps between posts.
- **Parked cars:** the samples under them are blocked.
- **Corners** join the sides of a block. **Crossings** join blocks: zebras at the signals
  and on major roads, and unmarked crossings on lanes. Each crossing's lines are checked
  from kerb to kerb.
- **Shop fronts and venue doors** are found along each side.
- **Built lazily**, nearest side first, in 0.5 ms slices within 0.7 ms a frame, or 3 ms
  while nothing near is ready yet.
- **Off the lanes** (to a shop front, a door or a kerb place), each step is checked against
  the colliders.
- **Measured:**
  - across the 16-run sweep, nobody was inside geometry in 15 runs and one person in the
    other;
  - 0–1 overlapping pairs in each run;
  - no crossing started against a red light.

**Sound (`src/audio/crowd.js`)**
- **Crowd murmur:** as loud as the people near the camera are many and close. It is quieter
  in the rain and muffled indoors.
- **Talking:** up to three voices follow the nearest people who are speaking. Each voice is
  synthesised at the person's own pitch, through moving vowel formants, with consonant hiss.
  - Syllables, vowels, phrase lengths, pauses and intonation are drawn fresh each time, with
    questions rising at the end.
  - It reads as speech overheard in passing, never words, and never loops.
- **One-shots:**
  - laughter, one group at a time;
  - a gasp when a car comes too close;
  - footsteps of the nearest people: clicks for hard soles, scuffs for trainers, a thump
    for heavy steps and splashes on wet ground. They are rate-limited and go through
    pooled panners.

**Rendering and animation (`render.js`, `pose.js`)**
- **One shared 18-bone rig.** Every garment is an instanced mesh skinned on the GPU from a
  bone texture with one row per person. That is 78 meshes in all.
- **Per person:** three colours per garment, the pattern and its scale, and skin and hair
  colour.
- **Procedural poses:** walking (pace, stride, arm swing, bounce, lean), standing weight
  shifts, sitting on benches and on the ground, talking gestures, laughing, holding a phone,
  an umbrella or a bag, hands in pockets, and head and eye turns toward what they look at.

**Performance**
- **Simulation:**
  - pooled people and records;
  - simulated within 74 m and kept to 92 m;
  - updated every frame within 40 m, every second frame within 60 m and every third beyond;
  - a grid for neighbour queries;
  - a time budget for spawning.
- **Drawing:**
  - drawn within 95 m, culled to the view;
  - posed every frame within 20 m, every second frame within 42 m and every fourth beyond;
  - small parts (shoes, accessories, small bags, the phone) dropped beyond 48 m;
  - only the larger garments cast shadows.
- **Measured headless:**
  - the update averages 0.02–0.51 ms a frame across the sweep;
  - after warm-up, 3 frames in 749 took over 2 ms and 1 over 4 ms;
  - the spike was outside the instrumented parts (garbage collection).
- **Measured in the page** (software renderer):
  - posing and upload: 0.2–0.7 ms;
  - people add 76–94 draw calls to 480–1,670 (about 5%) and 85–120k triangles.

### Testing
- **Headless simulation:** a 16-run sweep of 45 simulated seconds each, covering:
  - neon (day, night, 3 am, heavy rain);
  - entertainment (day, late night);
  - shotengai (morning, evening);
  - residential (morning, 1:30 am);
  - office (morning, evening);
  - alternative (night), harbour, park and industrial.

  Each run checks:
  - people inside colliders;
  - people floating or sunk;
  - overlapping pairs;
  - crossings started against the signal;
  - the update time.

  Results: one person inside geometry in the whole sweep, 0–1 overlapping pairs per run, no
  crossing on red.
- **Outfit checks:**
  - lineups of every style in daylight, close up and at 5 m;
  - an exact test of every bottom against every top for poke-through, now clean.
- **Browser (SwiftShader):** the game loads and starts with no console errors, and the audio
  context runs with the crowd module.
  - Street screenshots were taken in:
    - neon (afternoon, night, rain);
    - shotengai (noon, afternoon);
    - entertainment (late night);
    - alternative (night);
    - office (morning);
    - residential (evening).
  - **Doors:** with the nearby venues built, people opened open venues' doors 55 times
    across three districts in 2 simulated minutes each (restaurants, bars, clubs, arcades).
- **Audio:** the crowd module was rendered offline in the browser with a staged scene. The
  murmur, voices, laughter and footsteps each played at the intended level, with no errors.

### Changed files
- New:
  - `src/world/npc/body.js`: rig and garment catalogue;
  - `look.js`: styles and outfits;
  - `pose.js`: procedural animation;
  - `render.js`: instanced GPU skinning;
  - `nav.js`: pedestrian network;
  - `system.js`: population and behaviour;
  - `src/audio/crowd.js`.
- Changed:
  - `src/main.js`: people in the loop and the shader warm-up, a merged pedestrian list for
    the traffic, the people count in the FPS line;
  - `src/audio/audio.js`: crowd sounds;
  - `src/world/interiors/manager.js`: `npcDoor`, doors opening for passers-by;
  - `src/world/wildlife/system.js`: the traffic's pedestrian list is now merged in
    `main.js`.

### Limitations
- **Venues:** people go in and come out of venues, but nobody is drawn inside: the rooms the
  player enters stay empty.
- **Where they walk:** people use pavements, lane edges, crossings and park paths and lawns.
  They do not use pedestrian bridges, stairs, station platforms, trains or buses, and they
  do not cross the middle of big plazas.
- **Voices** are deliberately unintelligible. Faces have simple painted features, and there
  is no lip movement.
- **Doors:** a venue whose door does not face a block side gets no door stop, so nobody
  enters it from the street. One konbini in the entertainment test area is like this.
- **Performance** was measured on one CPU core with a software renderer, which ran the full
  scene at about 1.5 fps. Behaviour in the page was therefore tested by stepping the
  simulation directly. The GPU cost on real hardware is not measured.

## v0.14.0: ambient wildlife

### What changed

**A small, fixed population**
- The city now has 1,146 stray cats, 195 dogs and 5,126 birds in 1,165 flocks: 2,867
  pigeons, 1,633 sparrows, 466 crows and 160 gulls.
- **Reproducible:** each animal is given a home when the city is generated, from the block's
  seed and its district. That home is its block, or a 60 m cell of one of the big parks.
- **Persistent:** nothing spawns or despawns around the player. A distant animal is only
  paused and not drawn. The same animals are in the same streets every time.
- **Distribution** (per hectare of each district):

  | District | Cats | Dogs | Birds |
  | --- | --- | --- | --- |
  | old town | 4.8 | 0.13 | 21 |
  | residential | 4.1 | 0.65 | 12 |
  | suburb | 3.9 | 1.0 | 9 |
  | shotengai | 3.5 | 0.12 | 21 |
  | seaside | 2.9 | 0.52 | 9 (gulls) |
  | pocket parks | 1.7 | 1.8 | 20 |
  | entertainment | 1.3 | 0 | 9 |
  | industrial | 0.9 | 0 | 1.6 |
  | neon / office / towers | 0–0.4 | 0 | 1–8 |

  The four landmark parks add another 38 cats, 42 dogs and 454 birds. Gulls keep to the
  coast, the harbour and the rivers. Sparrows keep to the wires of the low-rise streets.
  Pigeons gather at shrines, shopping streets and plazas, and crows round the houses, the
  parks and the garbage points.

**Places to be (`src/world/wildlife/system.js`, `spots.js`)**
- When a chunk loads, its street dressing notes what it offers animals:
  - overhead wires and pole and lamp tops;
  - garbage points, bins and vending machines;
  - benches and tree crowns.
- The chunk's colliders add more:
  - low garden walls and fence bases, which cats jump onto;
  - parapets and balcony fronts, for birds;
  - waterfront railings, for gulls.
- Open ground is sampled in parks, shrine and temple courts, house yards, wide pavements and
  quays. Nooks are found at the foot of the facades and walls along every street.
- Every spot is tested against the collision world:
  - the animal's whole body must fit there at the facing it will use;
  - the ground must be under it, or a real top it stands on;
  - there must be room overhead;
  - each spot is marked as roofed or not, so animals can find shelter from the rain.

**Cats**
- Walk along the pavements round their block.
- Sit and loaf in nooks by the buildings and doorways.
- Doze and sleep curled up, more often somewhere sheltered.
- Rest by bins and vending machines.
- Jump up to sit on garden walls, with the tail hanging down, and jump back down.
- Explore the gaps and alleys at the edge of their block.
- Stop to look round, groom and watch the player or a passing car.
- They are out at dusk and at night and doze through the middle of the day. In the rain
  they head for cover.

**Dogs:** stand, sit, lie down, sleep and move between nearby places in yards, on lawns and
in nooks, mainly in residential streets, the suburbs and the parks. Some will bark at you
(about a third of them).

**Birds**
- Perch on wires (swaying with the wire in the wind), pole and lamp tops, parapets, rails,
  benches and tree crowns.
- Forage on the ground: hopping, pecking and pottering about.
- Preen, and turn round on their perch.
- Fly between buildings on curved paths that clear the roofs, with flapping and gliding
  that differ by species. They flare to land and take off again.
- Each flock moves as a group but its birds act on their own. At night they roost.

**Behaviour:** a few calm states: idle, standing, looking round, walking, sitting, loafing,
lying, sleeping, grooming, moving to another place and flying.
- Durations are long and random per animal, and shaped by the hour and the weather.
- Postures blend into each other, and turns go the way round that has room.
- **Walks:** checked for the whole body before they start. A cat arrives at a place facing
  the way it will sit, so it does not have to turn round against a wall or a machine.
- **Startling:** a running player, a very close one or a car makes cats slip away and
  flocks lift off and settle elsewhere.
- **Traffic:** a cat or dog on the carriageway joins the traffic's pedestrian list, so cars
  wait for it.
- **No interaction:** there is nothing to collect, command, fight or own.

**Animation**
- Procedural, on instanced parts:
  - cats and dogs: body, head, four legs and a two-piece tail;
  - birds: body and two wings.
- **Cats and dogs:** walk and trot gaits, crouch and jump, sitting, loafing, lying and
  curled sleep, grooming, head turns that track what they are watching, and a tail that
  hangs off walls and benches.
- **Birds:** flapping, gliding, banking, the landing flare, pecking, preening, and fluffing
  up when asleep.

**Sounds (`src/audio/animals.js`)**
- Short synthesised spatial one-shots:
  - cats: a meow, and a purr right next to a contented cat;
  - dogs: barks, and yaps from the small dogs;
  - birds: pigeon coos, crow caws, sparrow chirps, gull cries and the clatter of wings at
    take-off.
- Each is rate-limited per type, with at least 0.7 s between any two sounds.
- Birds are silent at night and quieter in the rain.
- Measured: 1–5 animal sounds a minute in a busy area.
- The old non-spatial ambient crow is now rarer and quieter, since real crows call.

**Performance**
- **Distance activation:** cats are simulated within 100 m, dogs within 110 m and flocks
  within 150 m, so typically 12–57 are active. Beyond 55 m they update every third frame.
  Waking animals has a 2 ms budget per pass, nearest first.
- **Decisions** (new routes, flights, scatters) share a budget of 1.5 ms a frame. The spot
  pass for new chunks is cut into 0.4 ms slices within 1.2 ms a frame.
- **Drawing:**
  - 13 instanced meshes shared by every animal, capped at 56 cats, 18 dogs and 160 birds
    on screen;
  - culled by frustum and by distance (birds from 50 m for sparrows to 130 m for gulls);
  - only the cats' and dogs' bodies, heads and legs cast shadows.
- **Measured in the page:** the update costs 0.2–0.3 ms a frame and drawing 0.06–0.18 ms.
  The occasional spike also appeared, at the same size, in a fixed-cost control loop, so
  it is the single-core test machine.

### Testing
- **Headless simulation:** 2–4 simulated minutes in each of eight districts, by day, at
  night and in rain. Each sample checks that:
  - no cat or dog floats, sinks or overlaps a collider with any part of its body;
  - no bird floats or sits inside geometry.

  Final runs: zero cases, apart from crows on the old-style street lamps. Those lamps'
  colliders reach 6 m, above the drawn 4.6 m post, and the birds sit on the drawn top.
  Walks: 0 aborted in seven districts, 1 in the entertainment district.
- **Browser (SwiftShader):** the game loads and starts with no console errors.
  - Screenshots by day, at dusk, at night and in rain show grounded cats and dogs in
    alleys, yards and parks, sparrows on wires, a crow on a pole top, pigeons and crows on
    the ground and a crow in flight.
  - Each of the eight sounds was rendered offline and produces a signal of the expected
    length and level.

### Changed files
- New: `src/world/wildlife/system.js`, `models.js`, `spots.js` and `src/audio/animals.js`.
- Changed:
  - `src/main.js`: wildlife in the loop, animal counts in the FPS line;
  - `src/audio/audio.js`: animal sounds, a quieter ambient crow;
  - `src/world/world.js`: spot notes from the static landmark parks;
  - `src/world/props.js`, `specials.js` and `cables.js`: perch notes on lamps, poles,
    wires, bins, vending machines, benches and trees.

### Limitations
- No perches on pitched house roofs (ridges), only flat-roof parapets and the street
  furniture.
- Cats only jump onto walls and benches, and no animal climbs stairs.
- Animals stay out of interiors, stations and vehicles.
- Benches, trees and wires have no colliders. Their perches are checked against the drawn
  heights instead.
- Wires and very thin signs are not obstacles to flight.
- Performance was measured in a software renderer on one CPU core.

## v0.13.0: drivable cars and ambient traffic

### What changed

**Cars you can drive**
- Every car parked in the city can be driven: kerbside cars, driveways, coin parking, shop
  lots, the taxi ranks and the roadworks truck. Walk up to the driver's door (on the right,
  as in Japan) and press E. You step to the door, it opens, you sit, it closes and the engine
  starts. E again at walking pace gets you out on the kerb side that is free. The car stays
  where you left it ("Drive your …"), and it is saved with the game, with you in it if you
  were driving.
- **Controls:** W / S accelerate and brake, and S at a standstill selects reverse. A / D
  steer, Space is the handbrake, Q the horn, L cycles the headlights (auto, on, off), C sets
  cruise control and V switches to the cabin view. On a gamepad: RT / LT, the left stick, A
  for the handbrake and LB for the horn. A HUD shows speed, gear and what is switched on.
- **The cabin:** seats, a dashboard with a lit gauge, a steering wheel that turns with the
  front wheels (and your hands on it), mirrors, door panels, glass, a dome light at night
  and a taxi meter in the taxis. The camera sits at the driver's eye. The chase camera
  swings in behind the car when you have not moved the mouse for a moment, widens with
  speed and keeps clear of walls.

**Vehicle physics (`src/world/traffic/drive.js`)**
- A bicycle model with a tyre force on each axle that saturates at the grip limit, at
  120 steps a second.
- An engine with a torque curve and an automatic gearbox (4 to 6 gears). The clutch slips
  while pulling away and the engine brakes off the throttle.
- Mass and power per kind, from an 860 kg kei car to a 3.6 t box truck.
- Springs for pitch under braking and acceleration and roll in the turns. The wheels follow
  kerbs and ramps.
- **Grip:** wet roads have 72 % of the dry grip. The steering lock depends on speed: full
  lock at a crawl, and at speed only what the tyres can hold. The rear has a little more
  grip than the front, so at the limit the car pushes wide and does not spin. The handbrake
  takes the rear grip away for a slide.
- **Collisions:** the car is pushed out of buildings, poles, other cars and parked cars and
  bounces off them, and an off-centre hit turns it. Retaining walls and drops of more than
  a metre (river banks, the edges of cuttings) stop it, as does deep water.
- **Measured (dry, flat road):**

  | Vehicle | 0–50 km/h | 0–100 km/h | Top speed | 50–0 km/h dry / wet | Turning circle |
  | --- | --- | --- | --- | --- | --- |
  | kei car | 5.1 s | 17.3 s | 130 km/h | 10.0 / 13.7 m | 6.7 m |
  | sedan | 3.5 s | 10.9 s | 183 km/h | 10.0 / 13.8 m | 7.7 m |
  | taxi | 5.1 s | 16.0 s | 163 km/h | 10.0 / 13.7 m | 6.5 m |
  | box truck | 7.1 s | 37.4 s | 108 km/h | 13.3 / 18.2 m | 9.3 m |

  The turning circle is measured at the body's centre. Full steering at 60 km/h holds
  about 0.9 g, or 0.7 g in the tall vans and trucks.

**Ambient traffic (`src/world/traffic/system.js`, `lanes.js`)**
- **Lanes:** cars drive in lanes built from the road graph, on the left. Corners are fillet
  arcs, with a speed limit from the curve's radius.
- **Routes:** each car follows a coherent route (A* to a destination at least 160 m away)
  and indicates before it turns.
- **Following:** the intelligent driver model, with a following time per car and longer
  gaps and gentler braking in the rain.
- **Junctions:**
  - Cars stop for red lights, and for amber when there is room to stop.
  - Minor roads give way at junctions without lights, and stop signs mean a full stop.
  - All traffic stops for the scramble crossings' pedestrian phase.
  - A car only enters a junction once nothing in it crosses its path. Cars claim the
    junction, and conflict points between paths are worked out once.
  - Right turns wait in the box for a gap in oncoming traffic.
  - No car stops inside a junction without room on the far side. Junctions a few metres
    apart are taken as one.
- **Other road users:** cars steer round parked cars and roadworks. They cross the centre
  line only when the oncoming lane is clear. They stop for the player on foot, the
  player's car and buses, and honk when kept waiting. Level crossings hold them while the
  bells ring. Buses now stop for cars ahead of them too.
- **Testing:** headless simulations at six locations, 180–240 s each, by day and night, dry
  and in rain. They had no cars overlapping and no cars stuck. 1–2 % of stop-line crossings
  were on red, all in the last instant of amber.

**Vehicle variety**
- Twelve low-poly kinds: kei car, compact, sedan, wagon, minivan, taxi, tall taxi, van, kei
  van, kei truck, utility truck and box truck.
- Eight colour and detail variants each, with fleet liveries made of plain colours and shapes
  (no text, no real brands).

**District-aware traffic**
- The number of cars follows the district and the hour. Median cars round the player
  (high preset):

  | District | 03:00 | 08:00 | 13:00 | 18:00 | 23:00 |
  | --- | --- | --- | --- | --- | --- |
  | nightlife (neon, entertainment) | 43 | 50 | 41 | 50 | 44 |
  | business (office, towers) | 9 | 50 | 45 | 50 | 14 |
  | mixed and shopping streets | 8 | 38 | 31 | 38 | 12 |
  | industrial and port | 5 | 41 | 33 | 41 | 8 |
  | residential | 6 | 27 | 21 | 27 | 8 |

- The mix follows the district too. Industrial areas get vans, kei vans, kei trucks and box
  trucks. Nightlife areas get taxis, more of them at night. Narrow lanes take only kei cars,
  kei vans, compacts and kei trucks, and few of them.
- Rain thins the traffic by 15 % and slows it.

**Pedestrian hooks:** nothing walks yet (the city stays static). A `peds` list in the traffic
system is checked at junction entry and along every car's path, ready for an NPC system.

**Audio (`src/audio/cars.js`)**
- **Your car:** an engine that follows the revs and throttle through the gears, intake
  noise, the tyres' roll and squeal, brake squeal at a crawl, wind at speed, the hiss of a
  wet road, rain drumming on the roof and the horn.
- **Other cars:** the six nearest each have an engine note that climbs as they pull away,
  plus tyre roll and wet hiss.
- **Events:** doors, the starter, the engine going off, crashes and horns.
- **Inside:** with the doors shut the street is muffled through the cabin, much more in the
  cabin view.

**Lights and weather:** headlights come on at dusk and in rain, with a pool of light on the
road ahead. Tail lights brighten under braking, and reverse lights and indicators work. All
of them show in the wet-road reflections. From the driver's seat your own lamp halos are
hidden.

**Performance**
- Cars are pooled, with three levels of detail by distance. Wheels and lamps are instanced.
- Cars more than 180 m away think every third frame. Junctions use a spatial grid, and
  colliders exist only near the player.
- The simulation costs 0.14–0.20 ms a frame for 50 cars.
- Traffic adds about 90 draw calls to a frame of about 950, and about 2 % more triangles.
- All car shaders are compiled at load: 114 programs before and after a night drive in rain.

### Changed files
- New: `src/world/traffic/{system,lanes,drive,models}.js`, `src/audio/cars.js`.
- Changed:
  - `src/main.js`: traffic in the loop, E priority, lights, saving;
  - `src/player/player.js`: drive camera, gamepad triggers, driving state;
  - `src/player/anim.js`: driving pose;
  - `src/ui/hud.js`: drive HUD, car prompts;
  - `game/index.html`: HUD and controls help;
  - `src/audio/audio.js`: car sounds, cabin muffling;
  - `src/world/world.js` and `vehicles.js`: parked cars handed to the traffic system;
  - `src/world/collision.js`: vehicles skipped for the car camera;
  - `src/world/transit/system.js`: buses stop for cars.

### Limitations
- No pedestrians (by design for now). The hooks are in place.
- AI cars do not change lanes on multi-lane roads. They keep the lane they need for their
  next turn.
- Collisions between AI cars are prevented rather than simulated. A car the player hits
  stops and honks but is not pushed.
- There is no damage model.
- The driving model is tuned for keyboard play. With an analogue stick, steering at speed
  is still limited to what the tyres can hold.
- Performance was measured in a software renderer (SwiftShader). Real GPUs will differ, but
  the relative costs above hold.

## v0.12.1: no more seeing through stations, bridges and overhangs

### What changed

**The bug: surfaces you could look straight through**
- Under the elevated stations of the Bayside and Chūō lines you could see the sky and
  the platform canopies through the deck. Floating beams and strips of sky showed where
  the station floor should have been.
- The cause: a box built by the mesh builder had no underside unless one was asked for.
  Every overhead box drawn without one was open from below. That covered station slabs,
  footbridge girders, canopies, balconies, corridors, lamp heads, signal heads and
  wall-mounted AC units.
- **Stair flights at the stations:** the risers and side panels faced inwards, so from the
  street you looked through the stair into the landing.
- **Bayside stations on curves:** the station slabs are straight but the viaduct bends
  away under them, up to 3.3 m at the ends at Odaiba. That left a long slot of sky between
  the slab and the deck.

**The fixes**
- **Undersides by default (`src/gfx/builder.js`):** a box or rounded box that starts 0.3 m
  or more above its builder's ground now gets an underside unless it says otherwise. Boxes
  on the ground stay open. Rooftop items and parked car cabins opt out, since nobody can
  see under them.
- **Pitched roofs** draw both sides of their slopes and hips, so the eaves no longer show
  sky from the street. The hisashi eaves over shop fronts do the same.
- **Elevated stations (`lines.js`, `rail.js`):** the deck slabs, landings and line-colour
  canopy fascias get undersides. Stair risers and side panels now face out. A new end
  wall closes the space under each flight, and a filler strip closes the curve gap at the
  Bayside stations.
- **Ground stations, footbridges and bus shelters:** the canopy bands, footbridge girders
  and deck lights, and the shelter roofs, frames and timetable displays now have
  undersides.
- **Small parts:** classic lamp globes and hats are closed, convex mirrors have a back,
  and wall-mounted AC units have a bottom.
- **Faces that fought:** on a front-corridor apartment block, the top corridor slab was
  drawn twice and both copies flickered against each other. The phone booth light panel
  and the parking sign stripes also shared planes with other faces. All three are fixed.

### Testing
- **Back-face render scan:** each viewpoint is drawn with every back face that reaches the
  screen marked in red, and the red pixels are counted per structure. Old and fixed builds
  used the same viewpoints:
  - footbridges: 3.34M → 0.27M red pixels (162 points);
  - Chūō Line stations: 3.13M → 0.30M;
  - Bayside stations: 4.05M → 1.14M. Most of what remains comes from viewpoints at the
    water's surface looking up through the canal cut in the terrain, a known artefact of
    the scan.
- **Headless audits:**
  - Over 275 chunks, overhead boxes left open went from 48,884 to 14. Those 14 are boxes
    on retaining-wall edges.
  - A triangle-level check found every up-facing surface 2.2 m or more above walkable
    ground with nothing under it. It dropped from 98,388 triangles to 7,810. Most of the
    rest are tower crowns 140 m up and the insides of tree crowns.
- **Screenshots from below:** Odaiba, Shibaura, Shiodome, Nakano and a footbridge, with
  their back-face dumps.

### Cost
- About 5.8% more triangles in a city frame (7.98M → 8.45M over 275 sampled chunks).

### Limitations
- Signs are still single-sided where they hang flat against a wall.
- Tree crowns are closed blobs and correct, but the triangle audit still lists them.

## v0.12.0: trains and buses you can ride

### What changed

**Routes (`src/world/transit/network.js`)**
- The network runs on the railways, stations and roads the city already had. No new
  corridors were cut through blocks.
- **Railways (13 trains):**
  - **LP Loop Line** (環状線), elevated, both directions (3 trains each way):
    Ikebukuro, Akihabara, Tokyo, Hamamatsuchō, Ebisu, Shibuya and Shinjuku. About
    5.2 km round.
  - **CH Chūō Line**, elevated (2 trains): Mitaka, Nakano and Shinjuku West.
  - **KG Kaigan Line**, at street level with level crossings (2 trains): Shibuya,
    Shimokitazawa, Seijō and Kaigan.
  - **BY Bayside Transit**, an elevated automated line (2 trains): Shiodome, Shibaura
    and Odaiba.
  - **FR Rinkai Freight Line** (1 train): a freight shuttle between the port yard and
    the north end. It does not take passengers.
- **Buses (15 buses, 62 stops, all on the city's own streets):**
  - **渋01** Shibuya – Roppongi – Hamamatsuchō (3 buses, 11 stops);
  - **宿02** Shinjuku – Kabukichō – Ikebukuro (7 stops);
  - **東03** Tokyo Sta. – Akihabara – Asakusa (11 stops);
  - **渋04** Shibuya – Harajuku – Nakano (10 stops);
  - **銀05** Ginza – Tsukiji – Fukagawa (7 stops);
  - **恵06** Ebisu – Meguro – Shinagawa (10 stops);
  - **渋07** Shibuya – Shimokitazawa – Setagaya (8 stops).
  - Routes 宿02 to 渋07 run 2 buses each.
  - Each route runs out to its far end and back along the same streets.
  - Stops are named after the station when one is beside them (e.g. 渋谷駅前),
    otherwise after the district and its chōme.

**Railway infrastructure (`src/world/lines.js`, `src/world/rail.js`)**
- **Level crossings:** 40 crossings on the Kaigan and freight lines. Their barrier arms
  now move and their lamps flash. Bells start when a train approaches, and the arms come
  down 3 s later. Buses wait at the stop line until the arms are up again.
- **Covered way:** the freight line runs through an 84 m cut-and-cover tunnel at
  Kita-Futō (北埠頭), with portals, a dark interior with wall lamps, and a grassed deck
  with railings on top. A site search placed it: no stations, streets, water or yard
  tracks nearby.
- **Platform signs:**
  - the station nameboards on every platform show the previous and next stations in
    the line colour, with arrows (◀ 前 / 次 ▶);
  - ground-level stations have yellow 出口 Exit signs over the platform ends.
- **Bus lanes and stops:**
  - on the arterial roads the buses use, the kerb lane is a bus lane, marked with a
    solid line and バス専用 painted on the road;
  - each stop has a pole with its name board, route number plates and a lit timetable,
    plus a glass shelter where the pavement is wide enough;
  - parked cars and roadworks are kept off the kerbs where buses pull in.

**Vehicles (`src/world/transit/models.js`, `src/world/transit/system.js`)**
- **Train stock:** Loop, Chūō, Kaigan and Bayside trains each have their own livery,
  car length and door layout. The freight train has a locomotive and container wagons.
- **Bus:** one design with front and middle doors on the kerb side and a raised rear
  section.
- **Inside:** bench or bus seats, standing room, grab rails and hanging straps, windows
  and door glass, ceiling lights, lit displays over the train doors, and lit destination
  signs in front and on the side.
- **Movement along a path (`src/world/transit/path.js`):**
  - each vehicle follows its route path with acceleration and braking limits;
  - each axle is placed on the path, so cars follow curves without cutting corners;
  - trains keep a safe gap to the train in front (block spacing);
  - buses stop at red traffic lights;
  - vehicles stop for the player in their way, and sound the horn.
- **At stops:**
  - trains stop with their doors along the platform and open on the platform side;
  - buses pull in to the kerb on the left, since Japan drives on the left, and pull out
    again;
  - doors open, stay open (buses 11 s, trains 24 s, 38 s at a terminus), chime and
    close, then the vehicle moves off.
- **Collision:** while you are aboard with the doors shut, only the car's own walls,
  seats and doors collide with you. The car's walls hold you in as it moves.
- **Pooling and level of detail:**
  - cars near the camera get the full model with its interior;
  - distant cars use a low-detail body;
  - cars further away are not drawn but are still simulated;
  - full models, colliders, crossing gear and sound voices all come from small pools.
- **No passengers:** there are no other passengers or drivers. The city stays static,
  as asked earlier, so you ride alone.

**Riding**
- At a stop or a platform with a vehicle's doors open, the prompt reads e.g.
  "Board · 渋01 bus for Shibuya Sta.". Press **E**, or walk in through the doors.
- **Aboard:**
  - walk around the car, sit down (**E** at a seat) and stand up again;
  - the camera stays under the ceiling, and first person looks out of the windows.
- **Getting off:** at each stop the prompt offers "Get off · <stop>". You can also walk
  out of the open doors.
- After that you are back on the street or the platform, free to walk.

**Route information**
- **Transit panel (top right):**
  - at a stop or a platform it lists the next departures with route colour, code,
    destination and minutes, or "boarding";
  - aboard it shows "Next stop" or "Now stopping at" (in Japanese and English), the
    time to the stop and the door state.
- **Map (M):**
  - railway lines and stations as before;
  - bus routes in their colours, with bus stops as ringed dots;
  - live trains and buses;
  - the covered way drawn as a dashed line.
  - Hover over a stop or station to see its name, the routes serving it, where they go
    and when the next one comes. Clicking still moves you there.
- **Minimap:** shows trains and buses near you.

**Audio (`src/audio/transit.js`)**
- **Train sounds:** a motor whine that rises with speed, rumble, a clack at each rail
  joint, brake squeal on arrival, and a horn.
- **Bus sounds:** a diesel engine with gear changes, a brake hiss at stops, its own door
  chimes and a horn.
- **Doors:** a chime as they open and close.
- **Departure melodies:** each station has its own short melody, generated (pentatonic)
  rather than copied from any real station.
- **Crossings:** bells at level crossings.
- **Platforms:** a low ambience while you stand on one.
- **Announcements:** spoken in Japanese and English through the browser's speech voices,
  where the system has them (e.g. "次は、新宿です。" / "The next station is Shinjuku.").
  They play aboard as the next stop approaches, and on platforms as a train comes in.
- **Your own vehicle:** it is heard from inside, muffled. Other vehicles are muffled when
  you are indoors.
- The old fake train sound in `audio.js` was removed.

### Files
- **New:**
  - `src/world/transit/network.js` (routes, stop placement, bus lanes);
  - `src/world/transit/path.js` (paths with arc length);
  - `src/world/transit/stops.js` (stop placement along roads and platforms);
  - `src/world/transit/models.js` (train and bus models, interiors, seats, doors);
  - `src/world/transit/system.js` (simulation, pooling, boarding, collisions, crossings,
    signs, passenger information);
  - `src/world/transit/boards.js` (nameboard neighbours);
  - `src/audio/transit.js` (vehicle sounds, chimes, melodies, bells, announcements).
- **Changed:**
  - `src/main.js` (wiring, update order, lights, fast travel leaves the vehicle);
  - `src/ui/hud.js` and `game/index.html` (transit panel, map and minimap);
  - `src/world/lines.js` and `src/world/rail.js` (crossing sites, covered way,
    nameboards, exit signs);
  - `src/world/world.js` (bus lanes, stops, stop lines, kerb furniture kept clear);
  - `src/world/props.js` (stop pole);
  - `src/world/collision.js` (filter for riding);
  - `src/player/player.js` (camera ceiling);
  - `src/gfx/signs.js` (bus plates, stop boards, destination signs, nameboards and exit
    signs; the sign atlas grew from 4096×5760 to 4096×6272);
  - `src/audio/audio.js` (the transit sounds, indoor muffling).

### Testing
- **Headless simulation, 600 s, all 28 vehicles:**
  - no errors and no deadlocks;
  - every route kept running. Arrivals per route: Bayside 16, Kaigan 20, Loop 20 and
    19, Chūō 18, 渋01 17, 東03 14, 宿02 14, 渋04 13, 銀05 13, 渋07 12, 恵06 11.
- **Bus alignment:** 22,848 samples of bus body corners against the kerbs and buildings
  on all routes. One sample overlapped a kerb, by 0.13 m (渋01, on a tight corner). No
  bus crossed a building or a pavement.
- **Level crossings:** over 600 s the arms were down 108 s on average. 渋07 crosses the
  Kaigan line 4 times and waited 54 s in all. Nothing was stuck.
- **In the browser, through the real input, player, collision and vehicle code:**
  - a Loop Line train stopped with its doors along the platform;
  - the prompt offered to board, boarding worked, and the camera stayed under the car
    ceiling;
  - the train carried the player 190 m to the next station;
  - the first-person view looked out of the windows;
  - a 渋01 bus at Roppongi 2-chōme offered "Board · 渋01 bus for Hamamatsuchō Kōen-mae"
    and took the player aboard.
- **Whole trips:**
  - **Kaigan Line:** walked up, boarded, sat down, rode from Shimokitazawa to Seijō
    (56 s), stood up, got off, and walked away on the platform (2.5 m).
  - **東03 bus:** boarded, rode to Akihabara Sta. (79 s), got off onto the pavement, and
    walked away (2.8 m).
- **Walls:** pushing into both side walls of a train at 4.9 m/s for several seconds while
  it ran: the player stopped at 1.04 m from the centre line (inner half-width 1.38 m)
  and stayed aboard.
- **Crossing:** screenshot of a lowered arm and lit lamps across a street.
- **Covered way:** screenshots of the portal, the lamp-lit interior and the deck.
- **Transit panel:** at Nakano it listed both Chūō trains boarding. Aboard the Loop Line
  it showed "Next stop 新宿 Shinjuku".
- **Map:** hovering over 銀座4丁目 showed "渋01 for Shibuya Sta. · 3 min".
- **Audio:** the context ran, vehicle voices were assigned to nearby routes, and the
  announcement for Shinjuku was spoken.
- **Existing systems:** the game loads. Walking, collision, the map, the minimap and
  the HUD work as before. No console errors in any of the runs.

### Performance
- **Headless simulation:**
  - building the transit system takes 84 ms at load;
  - simulating 28 vehicles costs about 0.07 ms per frame, with the worst frame at 3 ms.
- **In the page (SwiftShader), transit plus player update per frame:**
  - 0.2–0.4 ms on average on the street, at a station and riding a train;
  - 95th percentile 0.4–0.8 ms;
  - occasional single frames of 4–10 ms, from garbage collection and first-time
    geometry builds.
- **Drawing:**
  - 6–12 cars at full detail and 35–56 at low detail at a time;
  - up to 150 car colliders near the player;
  - level crossing gear is drawn only within 260 m;
  - at most 5 vehicle sound voices.

### Limitations and remaining issues
- **No other passengers or drivers.** The city is static by design.
- **Kerb gaps:** a few bus stops on short arterial runs (on 渋01, 宿02, 渋04, 銀05, 恵06 and
  渋07) leave the bus 1–2 m out from the kerb. There isn't room to pull in fully between
  the junctions.
- **Seats on buses:** while the doors are open, **E** offers "Get off" first, so sit down
  after the bus moves off.
- **Tunnels:** the Kaigan Line has no tunnel. No stretch of it is clear of streets and
  stations for long enough.
- **Freight crossing:** the freight train's short wait at its north end still closes the
  nearest crossing briefly.
- **Announcements:** they need speech voices installed on the system. Without them there
  are only the chimes.
- **Nameboards:** a station where two lines meet shows the previous and next stations
  of only one of its lines.

## v0.11.1: street light pools lie on the ground again

### What changed

**The bug: light pools floating as flat sheets**
- Every light that shines on the ground (street lamps, lanterns, shop fronts, signs) draws
  a soft pool of light under it. That pool was one flat square up to 13 m across, and only
  its four corners were lifted onto the terrain.
- Since the map gained hills, a square that reached a raised lot, the street below a
  retaining wall, a slope or the water tilted between its corners. It hung in the air as a
  lit sheet beside the lamp, or sank out of sight under the pavement.
- Of 2,350 street-lamp-sized lights sampled over 155 chunks, 598 had a pool floating more
  than 0.5 m above the ground somewhere, and 147 more than 1.5 m.

**The fix: pools draped over the ground (`GlowBuilder.groundPool` in `src/world/kit.js`)**
- A pool on the ground is now a grid of cells, about 0.85 to 1.2 m each. Each grid point
  stands on the surface you walk on, as the collision has it: the street, the kerbed
  pavement, the lot pad, the shore or a bridge deck (`World.poolGround`).
- **Kerbs:** the light is raised over the road beside a kerb and ramps up onto the
  pavement. Without this it dipped under the kerb stones and left dark wedges along the
  kerb.
- **Steps:** a cell across a retaining wall or a pad edge keeps to the lower side, tucked
  under the higher surface. The light runs up to the wall rather than bridging the drop.
  Slopes and steps are told apart by sampling the middle of the cell.
- **Left out:** cells over open water and cells inside a building's ground floor, so
  street light no longer shows on shop floors.
- Even ground still gets a single quad, and cells outside the round pool are skipped.
- Pools on raised floors (platforms, decks, footbridges, rooftops) stay flat quads as
  before. Interiors are unchanged.

**Cost**
- About 3 to 5 ms more to build each chunk, spread over the time-sliced chunk build.
- About 3,100 more glow vertices per chunk, and about 3% more triangles in a city frame.
  Frame times while walking and running are unchanged within measurement noise.

## v0.11.0: buildings you can walk into

### What changed

**Venues: 2,872 of the city's 14,614 buildings can be entered**
- The planner (`src/world/interiors/plan.js`) picks venues from the city layout and sizes
  each room to fit inside its building's shell, behind a real doorway in the facade.
- The kind follows the street and the district:
  - convenience stores on corners and main streets;
  - cafés, restaurants and bars in shopping and nightlife streets;
  - clothing, vintage and boutique shops in the shopping districts;
  - nightclubs and game centres in the entertainment districts;
  - coin laundries in the residential streets;
  - lobbies in office towers, department store halls in the big commercial blocks;
  - apartment buildings with a stair hall, and some of their flats.
- Counts in the current city: restaurants 644, flats 549, bars 476, cafés 366,
  convenience stores 207, office lobbies 168, vintage shops 140, apartment halls 108,
  game centres 53, clothing stores 49, coin laundries 47, boutiques 27, clubs 26 and
  department stores 12.

**Interior kinds and their layouts (`src/world/interiors/layouts.js`)**
- Each kind has two or three layouts. The variant is picked from the venue's seed and
  its district. Room sizes, materials, colours and furniture placement vary within each
  layout.
  - **Convenience store:** a chain store (brand stripe, hot snack case, self-serve
    coffee, ATM, gondola aisles, a wall of drinks fridges, magazines by the window) or a
    small corner shop with wooden shelves and a radio.
  - **Clothing:** streetwear (concrete, track lights, neon sign), bright basics, or
    denim with cubby shelving.
  - **Secondhand:** vintage clothing rails, an antique shop, or records and books in
    crates.
  - **Boutique:** a minimal shop with a jewellery case and plinths, a cosmetics
    boutique, or a concrete atelier.
  - **Café:** a kissaten (wainscot, sofas, siphon bar, bookshelf), a modern café with a
    communal table, or a coffee stand with stools.
  - **Restaurant:** a ramen counter with a ticket machine, an izakaya with a raised
    tatami area and paper lanterns, or a set-meal diner. All have an open kitchen.
  - **Bar:** a counter bar, a standing bar, or a record bar with sofas.
  - **Nightclub:** a DJ booth, speakers, a bar, a lit dance floor, colour-cycling lights
    and a mirror ball.
  - **Game centre:** crane games by the window, rows of cabinets, rhythm and medal
    machines.
  - **Coin laundry:** washers and dryers, a folding table, a change machine, vending.
  - **Office lobby:** a lift core with working lifts, a reception desk, a directory,
    ticket gates, sofas.
  - **Department store hall:** pillars, cosmetics islands, an information desk,
    chandeliers, a roped-off escalator.
  - **Apartment hall:** stairs up to a landing with the flat doors, mailboxes, a notice
    board.
  - **Flats:** a tatami flat, a studio or a student flat. Each has a genkan step,
    kitchenette, unit bath, futon or bed, low table, TV, closet and AC.
- **Detail:** furniture, shelving, counters and tills, fridges and freezers, pendants and
  ceiling panels, posters, signs and menus, clocks, switches and outlets, AC cassettes,
  exit signs, smoke detectors, extinguishers, plants and small clutter. All are built
  from a shared parts library (`parts.js`).
- **Windows:** windows inside show the daylight or the night.
- **Nobody is inside.** The city stays static: no staff, no customers. Counters say so
  ("Nobody is behind the counter", self-checkout, a bell to ring).

**Entering and leaving**
- Each venue's painted facade is cut out where its storefront or door is, and the real
  storefront, door and room are drawn there. A shader hole slot does the cut, so the
  static city geometry is untouched.
- **Doors:**
  - automatic sliding doors open as you walk up;
  - sliding and hinged doors open when you walk into them, or with **E**;
  - lift doors open when called.
- Doors close by themselves after a few seconds, but never on anyone in the doorway.
- Each door has a collider while it is shut, and a hinged door's leaf has one while it
  stands open.
- **No teleporting:** you walk through the door, and the room is there at the same
  position and height.
- **Inside:**
  - a label names the place as you enter;
  - rain stays outside;
  - the camera boom is shorter in small rooms;
  - the room's walls hide the city behind them, for the occlusion culling.

**Lighting**
- Room lights are real point lights: ceiling panels, downlights, pendants, lanterns,
  neon and fridge glow.
- They join the same light pool as the street lamps. The lights of the room you are in
  are always picked first.
- Room surfaces use their own shader: no sun, no sky, an ambient level set per room.
  Street surfaces ignore the room lights, and room surfaces ignore the street lights.
- The club and the game centre cycle their light colours.
- Light switches in flats and halls turn the room's main lights off.

**Interaction (E)**
- A prompt shows what **E** would do: open or close a door, sit down, look at a shelf or
  a counter, use a machine.
- **Seats:** chairs, stools, sofas, cushions and beds. You get up by walking off or
  pressing **E**, onto clear floor beside the seat.
- **Machines and switches:** vending machines (a random drink), washers and dryers,
  arcade cabinets and crane games, TVs, light switches and lift call buttons.
- **Looking:** most furniture has a line of description.
- None of this is required. There are no quests.

**Audio**
- **Outside sounds:** traffic, rain, wind, birds and trains are muffled indoors (lowpass
  and quieter), easing in as you pass the door.
- **Machines:** fridges, AC, washers, vending machines, arcade cabinets, and the club's
  kick drum and bass through the walls play as spatial sources. They are muffled from
  outside the room.
- **Doors:**
  - the automatic door's whoosh, and a two-note chime in convenience stores;
  - a wooden sliding door's rattle, with a small bell at eateries;
  - a hinged door's latch and creak, or a steel door's clunk;
  - the lift's ding.
- **Footsteps** sound like the floor (wood, tile, stone, vinyl, carpet, tatami). Indoors
  they get a short room reverb.
- **Background music:** original, synthesized as it plays (`src/audio/music.js`):
  - jazz trio in kissaten and bars;
  - a crackly radio in diners and laundries;
  - light pop in shops;
  - lounge in boutiques;
  - four on the floor in the club;
  - square-wave arpeggios in the game centre;
  - slow pads in lobbies.

**Performance**
- **Lazy building:** venues within 85 m are built in the background, the nearest first,
  one at a time and one phase per frame (layout and furniture, then the reach check,
  then meshes).
- **Cache:** up to 28 built venues are kept, and the least recently used are dropped.
- **Open venues:** at most 8 at a time, the nearest. An open venue has its meshes
  visible, its furniture colliders in the grid and a facade hole slot. Unopened venues
  cost nothing but a door collider.
- **Shared materials:** interiors use six materials, compiled during loading. Meshes are
  merged per material per venue.
- **Reach check:** a flood fill from the door, run as each venue is built:
  - things seen across a counter get a longer reach;
  - anything out of reach is dropped.

**Saving**
- Saving inside a venue keeps the height and the venue. On load, the room is built
  before the player is placed, so you are back in the same room, on an upper floor too.

### Files
- **New:**
  - `src/world/interiors/plan.js` (venue planning, door kinds, names);
  - `src/world/interiors/build.js` (room shell, storefronts, doors, mesh building, reach
    check);
  - `src/world/interiors/parts.js` (furniture and fixtures);
  - `src/world/interiors/layouts.js` (layouts per kind and variant);
  - `src/world/interiors/manager.js` (lazy build, open/close, doors, interaction, lights,
    sounds);
  - `src/audio/music.js`.
- **Changed:**
  - `src/main.js`, `src/ui/hud.js` and `game/index.html` (wiring, prompt, notes,
    minimap marks, the E key);
  - `src/audio/audio.js` (outdoor bus, interior sources, door sounds, footsteps);
  - `src/player/player.js` and `src/player/anim.js` (seating, chair pose);
  - `src/gfx/materials.js`, `src/gfx/render.js` and `src/gfx/builder.js` (interior
    shader, indoor lights, facade holes);
  - `src/gfx/textures.js` (interior texture layers), `src/gfx/weather.js` (dry box);
  - `src/world/visibility.js` (extra occluders);
  - `src/world/layout.js`, `src/world/buildings.js`, `src/world/world.js` and
    `src/world/dress.js` (venue planning, plugs, clear doorways).

### Testing
- **Headless build of every venue in every variant** (2,872 venues, 7,875 builds):
  - no exceptions;
  - every room reachable from its door (a flood fill on a 20 cm grid against the
    colliders);
  - every item and seat in reach, except the shopkeeper's stool behind the corner shop
    counter and a few café seats boxed in by tables (both dropped by the reach check).
  - The test found and fixed:
    - a missing import in the restaurant layouts;
    - a coffee machine facing the window;
    - student-flat boxes and antique-shop tables blocking the way;
    - items behind counters out of reach.
- **In the browser, through the real input, player, collision and door code, for one
  venue of each of the 14 kinds:**
  - walking in through the door: 1.6–1.7 s from the pavement, every door opened;
  - walking into the walls in five directions: the player never left the room or fell
    through the floor;
  - walking back out: hinged and sliding doors shut behind the player within 5.2 s.
    Automatic doors stay open while someone stands in front of them, as they should.
- **Screenshots inside each kind:** day, and night for the bar and the club. Also the
  storefronts from the street at night, a seated view, a dark flat with the lights
  switched off, and a convenience store in a storm (the rain stays outside the glass).
- **Interaction:**
  - sitting down and standing up (back on clear floor, free to walk);
  - arcade and crane;
  - the light switch and the TV;
  - the lift call: the doors open after 4.5 s.
- **Save and restore:** saved inside a flat on the 1st floor, reloaded, back in the same
  room at the same position, standing on its floor.
- No console errors.

### Performance
- **Headless SwiftShader**, v0.10.1 and v0.11.0 back to back, walking (day) and
  running (night) down streets of venues near Shibuya:
  - frame tick average 11.2 / 12.4 ms in v0.10.1 and 14.0 / 11.9 ms in v0.11.0, within
    the noise of software rendering;
  - draw calls 670 → 687 by day, 1,241 → 1,257 at night;
  - no shader compiles during play.
- **Interiors update:** 0.07–0.44 ms per frame on average.
- **Build steps:** most are 1–5 ms each. The worst single step was 13.5–24 ms across
  the test runs: the first venue of a kind built, before the JIT has warmed up. Before
  builds were split into phases, a whole build took up to 78 ms in one frame.

### Limitations and remaining issues
- **Rooms:** one room per venue, plus lift cars and the stair landing. Staff rooms,
  kitchens behind counters, bathrooms, neighbours' flats and the stairwell are closed
  doors.
- **Upper floors:** flats on upper floors open from their apartment hall's landing. Lift
  cars don't travel between floors: the buttons only answer.
- **Wall-mounted parts:** a few wall dressing parts (posters, signs) can overlap
  furniture on busy walls.
- **Club and game centre:** still dark by design; on dim screens they may need the
  brightness up.
- **Reflections:** wet-street reflections don't show the rooms behind the storefronts.
- **Light pool:** on the Low preset (4 lights), a big room shows only its nearest few
  lights at full strength. The rest of the room relies on its ambient level and the
  glowing fixtures.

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
