// What every enterable building turns out to be: a catalogue of themes (a kind of place with
// its own name, look and contents), and which of them fit which doorway of which building in
// which district.
//
// A theme is drawn by an archetype (its kind: a layout in layouts.js, rooms.js or retail.js)
// with the theme's mode, palette and words. The names here are the made-up ones a place falls
// back on; the real shops and chains (brands.js) and the one-off places (names.js) are given
// out over the finished plan by place.js.
//
// Slots (the doorway a theme can stand behind):
//   shop     glass shop front (pencil and commercial ground floors)
//   food     restaurant front           wood    wooden shop front (machiya, old izakaya)
//   lobby    office / tower lobby       dept    department store hall
//   hotel    hotel ground floor         konbini convenience store building
//   walkup   apartment stair hall       shutter a door in a roller shutter
//   garage   a side door into a shed    house   the front door of a house
//   unit     a flat behind a corridor door   hall the ground-floor door of a block of flats
//   door     a plain door in any other wall
import { RNG } from '../../core/rng.js';

// t(id, kind, label, jp, names, slots, o)
//   o: { dt: district weights (x), mode, v (layout variant), look, min: [W, D], front, door,
//        music, layer (map), say (counter / main item text), goods (what is on sale) }
const ALL = [];
function t(id, k, label, jp, names, s, o = {}) { ALL.push({ id, k, label, jp, names, s, ...o }); }

// district groups for the weights
const NIGHT = { neon: 2.2, entertainment: 2.6, alt: 1.6, mixed: 0.8, shotengai: 0.6, residential: 0.25, suburb: 0.15, office: 0.5, towers: 0.4, upscale: 0.8, oldtown: 0.6, seaside: 0.5 };
const FASHION = { upscale: 3, neon: 2, alt: 1.6, entertainment: 1, mixed: 0.8, towers: 0.8, office: 0.5, shotengai: 0.5, oldtown: 0.3, residential: 0.25, suburb: 0.2, seaside: 0.4 };
const LUX = { upscale: 4, towers: 1.6, neon: 1, office: 0.8, entertainment: 0.6, mixed: 0.3, alt: 0.2, shotengai: 0.1, oldtown: 0.1, residential: 0.05, suburb: 0.05, seaside: 0.1 };
const STREET = { alt: 3, neon: 2, mixed: 1, entertainment: 1, upscale: 0.8, shotengai: 0.6, seaside: 0.6, residential: 0.3, suburb: 0.2, office: 0.3, towers: 0.3, oldtown: 0.4 };
const UNDER = { alt: 4, neon: 1.2, entertainment: 1.2, mixed: 0.7, shotengai: 0.4, oldtown: 0.4, industrial: 0.8, harbor: 0.6, residential: 0.2, upscale: 0.3, office: 0.15, towers: 0.1, seaside: 0.3, suburb: 0.1 };
const LOCAL = { residential: 2, suburb: 2, shotengai: 2, oldtown: 1.6, mixed: 1.4, seaside: 1.4, alt: 0.8, neon: 0.5, entertainment: 0.4, office: 0.6, towers: 0.4, upscale: 0.6 };
const BUSY = { neon: 2, entertainment: 1.6, office: 1.4, towers: 1.4, mixed: 1.2, upscale: 1, shotengai: 1, alt: 0.8, residential: 0.5, suburb: 0.5, oldtown: 0.6, seaside: 0.8 };
const WORK = { office: 3, towers: 3, upscale: 1.2, mixed: 1, neon: 0.6, entertainment: 0.4, alt: 0.6, harbor: 1, industrial: 0.8, residential: 0.3, suburb: 0.2, shotengai: 0.3, oldtown: 0.3, seaside: 0.3 };
const OLD = { oldtown: 3, shotengai: 2, residential: 1, suburb: 0.8, mixed: 0.8, seaside: 1, alt: 0.8, neon: 0.4, entertainment: 0.4, office: 0.3, towers: 0.2, upscale: 0.5 };
const CREATIVE = { alt: 3, upscale: 1.6, mixed: 1.2, harbor: 1, industrial: 0.8, neon: 0.8, office: 0.8, towers: 0.6, residential: 0.4, oldtown: 0.6, shotengai: 0.4, seaside: 0.6, suburb: 0.3 };

// ================================================================ shops and fashion
t('gothsilver', 'boutique', 'Silver jeweller', 'シルバーアクセサリー', ['IRON ROSARY', 'Chapel Nine', 'HOLY STATIC', 'BLACK THORN SILVER'], { shop: 0.5 }, { dt: LUX, v: 2, mode: 'silver',
  look: { wall: 'WOOD', wallCol: '#3a2a20', floor: 'WOOD', floorCol: '#4a3426', ceilCol: '#2a2420', amb: 0.62, light: '#ffd8a0', ext: '#1a1614', frame: '#b8b8b0', accent: '#c8c8c0' },
  say: 'Heavy silver crosses, daggers and fleur-de-lis rings on black velvet, leather jackets on carved hangers.' });
t('boxlogo', 'clothing', 'Streetwear shop', 'ストリートウェア', ['REDLINE SUPPLY', 'NOMAD BOX', 'BLOCKLETTER', 'Kaido Supply'], { shop: 1.2 }, { dt: STREET, v: 0, mode: 'boxlogo',
  look: { wallCol: '#f4f4f2', floor: 'I_CONCRETE', floorCol: '#c8c8c4', accent: '#d8262e', ext: '#f4f4f2', frame: '#2a2a2a', pal: ['#d8262e', '#f4f4f2', '#1a1a1a', '#2a4a8a', '#808080'] },
  say: 'Box-logo tees folded in exact stacks. A queue rope stands ready for drop day.' });
t('apecamo', 'clothing', 'Camo streetwear shop', 'カモ柄ストリート', ['JUNGLE MOB', 'CAMO KINGDOM', 'Shark Hood Club'], { shop: 0.7 }, { dt: STREET, v: 0, mode: 'camo',
  look: { wall: 'I_CAMO', wallCol: '#c8d8a8', floor: 'I_CONCRETE', floorCol: '#a8a8a0', accent: '#f0c020', amb: 1.05, pal: ['#6a8a3a', '#3a5a2a', '#c8a85a', '#e85aa8', '#2a2a2a', '#f4f4f0'] },
  say: 'Hoodies with shark-mouth zips in every camo pattern there is. The sneakers turn slowly on lit plinths.' });
t('surfscript', 'clothing', 'Surf streetwear shop', 'サーフストリート', ['STRAND SURF CO.', 'Lowtide Script', 'Endless Swell'], { shop: 0.8 }, { dt: { ...STREET, seaside: 3 }, v: 1, mode: 'surf',
  look: { wall: 'I_SLATS', wallCol: '#e8dcc8', floor: 'I_WOODFLOOR', floorCol: '#c8a878', accent: '#2a2a2a', pal: ['#f4f0e4', '#2a2a2a', '#8ab0c8', '#e8c070', '#5a7a5a'] },
  say: 'Hand-written logo tees, bucket hats, a surfboard hung on the wall like a painting.' });
t('triskate', 'clothing', 'Skate streetwear shop', 'スケートストリート', ['TRIAD SKATE', 'Corner Kick Skate', 'TRI-LINE'], { shop: 0.6 }, { dt: STREET, v: 0, mode: 'skatewear',
  look: { wallCol: '#e8e8e4', floor: 'I_CONCRETE', floorCol: '#b8b8b0', accent: '#1a1a1a', pal: ['#1a1a1a', '#f4f4f0', '#3a6ad8', '#e8c020', '#c83030'] },
  say: 'Triangle-logo tracksuits and decks. A skate video plays on a loop with the sound off.' });
t('avantgarde', 'boutique', 'Avant-garde boutique', 'モード', ['Atelier Kuro', 'Hollow Heart', 'Maison Hōki', 'ASYMMETRIC'], { shop: 0.6 }, { dt: LUX, v: 0, mode: 'avant',
  look: { wallCol: '#f8f8f6', floor: 'I_CONCRETE', floorCol: '#d8d8d4', ext: '#f4f4f2', frame: '#d8d8d4', accent: '#d82a2a', amb: 1.1 },
  say: 'Six garments in a white room. Deconstructed jackets, a dress that seems inside out on purpose.' });
t('brutalist', 'boutique', 'Dark designer boutique', 'デザイナーズ', ['MONOLITH', 'Grey Cathedral', 'SLAB'], { shop: 0.5 }, { dt: LUX, v: 0, mode: 'brutal',
  look: { wall: 'I_CONCRETE', wallCol: '#8a8a88', floor: 'I_CONCRETE', floorCol: '#6a6a68', ceilCol: '#4a4a48', amb: 0.7, light: '#f4f0e8', ext: '#3a3a3a', frame: '#2a2a2a' },
  say: 'Long black coats, drop-crotch trousers and platform boots under one cold light. Concrete everywhere.' });
t('basics', 'store', 'Basics store', 'ベーシック衣料', ['KUMO BASICS', 'Plain Day', 'EVERYWEAR'], { shop: 1.2 }, { dt: BUSY, mode: 'stack', min: [6, 7],
  look: { wallCol: '#ffffff', floor: 'I_VINYL', floorCol: '#f4f4f2', accent: '#d8262e', amb: 1.25, light: '#f4f8ff', pal: ['#e8e4dc', '#2a2a30', '#3a5a8a', '#8a2a2a', '#c8b89a', '#d8c8e8', '#4a6a4a', '#f0c84a', '#6a8ab0'] },
  say: 'Cubbies of folded fleece and thermal tops in forty colours, sized from XS to 4XL.' });
t('basics2', 'store', 'Budget fashion store', 'プチプラ', ['HIBI', 'Good Daily', 'TWOFOLD'], { shop: 1 }, { dt: { ...BUSY, suburb: 1, residential: 1 }, mode: 'stack', min: [6, 7],
  look: { wallCol: '#f4f6f8', floor: 'I_VINYL', floorCol: '#e8eef4', accent: '#1d4fbf', amb: 1.2, pal: ['#1d4fbf', '#f4f4f0', '#2a2a30', '#e8a0b8', '#c8b89a', '#5a8a5a'] },
  say: 'Everything under 2,000 yen. A rail of wide trousers, a wall of sweatshirts.' });
t('fastfashion', 'clothing', 'Fast fashion store', 'ファストファッション', ['NOW & NEXT', 'RUNWAY 24', 'Seasonal'], { shop: 1 }, { dt: BUSY, v: 1, mode: 'fast', min: [6, 7],
  look: { wallCol: '#f8f8f8', floor: 'I_TERRAZZO', floorCol: '#e8e8e8', accent: '#1a1a1a', amb: 1.2, pal: ['#1a1a1a', '#f4f4f0', '#c8b89a', '#e8a0a8', '#8ab0c8', '#d8c040'] },
  say: 'Rails packed tight, a sale rack at the back, music a little too loud. New stock every Thursday.' });
t('minimalchain', 'clothing', 'Minimal fashion store', 'モードチェーン', ['ZENITH', 'LINEA', 'Atelier North'], { shop: 0.8 }, { dt: FASHION, v: 1, mode: 'minimal', min: [6, 7],
  look: { wallCol: '#f4f2ee', floor: 'I_MARBLE', floorCol: '#f0eee8', accent: '#1a1a1a', amb: 1.1, light: '#fff4e4', pal: ['#1a1a1a', '#e8e4dc', '#c8b89a', '#8a7a6a', '#f4f4f0'] },
  say: 'Black, camel, cream. Blazers on a long rail under spotlights. The staff all wear black.' });
t('swoosh', 'store', 'Sports shoe store', 'スポーツシューズ', ['VELOCITA', 'Stride Lab', 'AIRLINE ATHLETICS'], { shop: 0.9 }, { dt: BUSY, mode: 'sneaker', min: [5, 6],
  look: { wallCol: '#2e2e30', floor: 'I_CONCRETE', floorCol: '#b8b8b4', accent: '#ff5a1f', amb: 1.05, light: '#f4f8ff', ext: '#1a1a1a' },
  say: 'A wall of running shoes lit from inside each cubby. A treadmill to try them on.' });
t('threestripe', 'store', 'Retro sportswear store', 'レトロスポーツ', ['RETRO TRACK', 'Old School Stripe', 'TERRACE CLUB'], { shop: 0.7 }, { dt: STREET, mode: 'sneaker', min: [5, 6],
  look: { wallCol: '#f2f2ee', floor: 'I_WOODFLOOR', floorCol: '#c89a68', accent: '#1d4fbf', amb: 1.05 },
  say: 'Track jackets with three stripes down the sleeve, gum-sole trainers stacked in boxes.' });
t('greymile', 'store', 'Running shoe store', 'ランニングシューズ', ['GRAY MILE', 'Mile Marker', 'Dad Runner'], { shop: 0.6 }, { dt: BUSY, mode: 'sneaker', min: [5, 6],
  look: { wallCol: '#d8d8d6', floor: 'I_CONCRETE', floorCol: '#a8a8a4', accent: '#8a8a88', amb: 1.05 },
  say: 'Grey suede runners in every width. A foot scanner glows on a little podium.' });
t('vintagecl', 'vintage', 'Vintage clothing store', '古着屋', ['Furugi Kaisō', 'Second Tide', 'Dust & Denim', 'Kurumi Vintage'], { shop: 1.2, wood: 0.5, shutter: 0.3 }, { dt: { ...STREET, shotengai: 1.2, oldtown: 1 }, v: 0,
  say: 'Faded band tees, military jackets and a box of bandanas, all priced by hand on masking tape.' });
t('y2kthrift', 'vintage', 'Y2K thrift shop', 'Y2K古着', ['GLITTER ARCHIVE', 'Millennium Bug', 'Baby Phat Memories', 'CYBER BABE'], { shop: 0.8 }, { dt: STREET, v: 0, mode: 'y2k',
  look: { wallCol: '#f4c8e8', floor: 'I_CHECKER', floorCol: '#f0d8f0', accent: '#b84fff', amb: 1.1, light: '#ffd8f8', pal: ['#ff8ad8', '#c8c8d8', '#8ad8ff', '#f4f4f0', '#ffd24a', '#b84fff'] },
  say: 'Butterfly clips, rhinestone tops, low-rise jeans and a rack of chrome puffer jackets.' });
t('denim', 'clothing', 'Japanese denim store', 'デニム専門店', ['Indigo Mill', 'SELVEDGE 44', 'Okayama Blue', 'Rope Dye'], { shop: 0.9, wood: 0.4 }, { dt: { ...FASHION, oldtown: 1 }, v: 2, say: 'Raw selvedge jeans in neat piles by weight of the cotton. A chain-stitch machine sits by the till.' });
t('resale', 'store', 'Sneaker resale shop', 'スニーカー買取', ['HYPE VAULT', 'DEADSTOCK', 'Lace Locker', 'Grail Room'], { shop: 0.8 }, { dt: STREET, mode: 'resale', min: [4.5, 6],
  look: { wallCol: '#1a1a1c', floor: 'I_CHECKER', floorCol: '#d8d8d8', accent: '#29d8ff', amb: 0.85, light: '#f4f8ff', ext: '#1a1a1a' },
  say: 'Grails behind glass with price cards in six figures. An authenticator works under a lamp with a UV torch.' });
t('skateshop', 'store', 'Skateboard shop', 'スケートショップ', ['PAVEMENT DEPT', 'Grip & Bolt', 'Shibu Skate Supply', 'NINE PLY'], { shop: 0.9, shutter: 0.4 }, { dt: STREET, mode: 'deck', min: [4, 5.5],
  look: { wallCol: '#e8e4dc', floor: 'I_CONCRETE', floorCol: '#a8a49c', accent: '#e85a2a', amb: 1, decals: ['sticker', 'stickers', 'tag'] },
  say: 'A wall of blank and graphic decks, trucks under glass, a griptape roll on the counter. Stickers everywhere.' });
t('jeweller', 'store', 'Jewellery store', '宝石店', ['Maison Étoile', 'Hoshizora Jewels', 'Atelier Lune'], { shop: 0.5 }, { dt: LUX, mode: 'cases', min: [4, 5],
  look: { wallCol: '#f4ece0', floor: 'I_MARBLE', floorCol: '#f4f0ea', accent: '#c8a050', amb: 1.1, light: '#fff0dc', ext: '#e8e0d0', frame: '#c8a050' },
  say: 'Rings and necklaces on cream velvet. A jeweller\'s loupe rests beside a small brass scale.' });
t('piercingshop', 'salon', 'Piercing shop', 'ピアス専門店', ['STEEL HALO', 'Pierced Moon', 'Needle & Gem'], { shop: 0.4, shutter: 0.3 }, { dt: UNDER, mode: 'piercing', min: [3.6, 5],
  look: { wallCol: '#1a1a1c', floor: 'I_CHECKER', floorCol: '#d8d8d8', accent: '#ff4fd8', amb: 0.9, light: '#f4f8ff' },
  say: 'Titanium studs and hoops in a lit case, and a clean white chair behind a curtain.' });
t('handbags', 'boutique', 'Designer handbag store', 'ハンドバッグ', ['Maison Vellum', 'CROCHET & CLASP', 'Atelier Sac'], { shop: 0.5 }, { dt: LUX, v: 0, mode: 'bags',
  look: { wallCol: '#e8dcc8', floor: 'I_MARBLE', floorCol: '#f0e8dc', accent: '#8a6a3a', amb: 1.05, light: '#fff0d8', ext: '#d8ccb8', frame: '#8a6a3a' },
  say: 'Leather bags on lit niches, one per shelf. A pair of white gloves waits beside the mirror.' });
t('watches', 'store', 'Luxury watch store', '高級時計', ['CHRONOS GINZA', 'Tourbillon House', 'Minute Repeater'], { shop: 0.4 }, { dt: LUX, mode: 'watches', min: [4, 5],
  look: { wall: 'WOOD', wallCol: '#5a3a28', floor: 'I_CARPET', floorCol: '#3a2a28', accent: '#c8a050', amb: 0.8, light: '#fff0d8', ext: '#2a2420', frame: '#c8a050' },
  say: 'Watches on leather cushions, each with a little card. Two armchairs for those who sit down to buy.' });
t('jpstreet', 'clothing', 'Streetwear boutique', 'ストリートセレクト', ['Kumo Wear', 'URA STREET', 'Hikari Garments', 'Back Alley Select'], { shop: 1.2 }, { dt: STREET, v: 0 });
t('goth', 'clothing', 'Goth clothing store', 'ゴシック', ['Velvet Coffin', 'Moonlit Lace', 'NOCTURNE'], { shop: 0.5, shutter: 0.2 }, { dt: UNDER, v: 0, mode: 'goth',
  look: { wallCol: '#2a1a2a', floor: 'I_CHECKER', floorCol: '#8a8a8a', accent: '#8a2aa8', amb: 0.7, light: '#e8c8ff', pal: ['#1a1a1a', '#2a1a2a', '#5a1a3a', '#8a2aa8', '#e8e4dc'] },
  say: 'Lace dresses, platform boots, a corset on a headless mannequin. A candelabra lights the till.' });

// ================================================================ everyday shops
t('pharmacy', 'store', 'Pharmacy', 'ドラッグストア', ['Drug Hikari', 'Drug Taiyō', 'Kenkō Pharmacy', 'Matsuba Drug'], { shop: 1.4, door: 0.4 }, { dt: BUSY, mode: 'pharmacy', min: [5, 7],
  look: { wallCol: '#ffffff', floor: 'I_VINYL', floorCol: '#f4f4f2', accent: '#f0c020', amb: 1.3, light: '#f4f8ff' },
  say: 'Face masks, eye drops, cooling sheets, hangover drinks. A pharmacist in a white coat behind the counter.' });
t('barber', 'salon', 'Barber shop', '理容室', ['Barber Kaze', 'Rikō Barber', 'Crew Cut 1964', 'Barber Hinode'], { shop: 0.8, door: 0.7, shutter: 0.2 }, { dt: LOCAL, mode: 'barber',
  look: { wallCol: '#f4f2ee', floor: 'I_CHECKER', floorCol: '#e8e8e8', accent: '#c83030', amb: 1.1 },
  say: 'Two big leather chairs, hot towels in a steamer, a pole turning outside the window.' });
t('hairsalon', 'salon', 'Hair salon', '美容室', ['Salon Lumière', 'HAIR ATELIER SORA', 'Kaminoya', 'Brush & Bloom'], { shop: 1.1, door: 0.8 }, { dt: { ...FASHION, residential: 1, mixed: 1.4 }, mode: 'hair',
  look: { wallCol: '#f4f0e8', floor: 'I_WOODFLOOR', floorCol: '#d8c0a0', accent: '#c8a888', amb: 1.1, light: '#fff4e4' },
  say: 'Mirrors with bulbs, a row of chairs, a shampoo bay at the back with reclining seats.' });
t('nails', 'salon', 'Nail salon', 'ネイルサロン', ['Nail Hana', 'Gloss & Tip', 'NAIL ROOM PEARL'], { shop: 0.7, door: 0.6 }, { dt: FASHION, mode: 'nails',
  look: { wallCol: '#f8e4ec', floor: 'I_MARBLE', floorCol: '#f4ecee', accent: '#e87ab8', amb: 1.15, light: '#fff0f4' },
  say: 'A wall of polish in rainbow order, UV lamps and little hand cushions at each table.' });
t('laundry', 'laundry', 'Coin laundry', 'コインランドリー', ['Coin Laundry Sora', 'Wash House Mizu', 'Laundry Awa', 'Coin Laundry Hinode'], { shop: 0.9, door: 0.4, hall: 0.6 }, { dt: LOCAL });
t('drycleaner', 'service', 'Dry cleaner', 'クリーニング店', ['Clean Hakuyō', 'White Crane Cleaning', 'Kirei Dry'], { shop: 0.8, door: 0.6 }, { dt: LOCAL, mode: 'cleaner',
  look: { wallCol: '#eef2f4', floor: 'I_VINYL', floorCol: '#e4e8ea', accent: '#1d6fd8', amb: 1.15 },
  say: 'Shirts in plastic covers ride a conveyor rail. Ticket stubs are pinned in neat rows.' });
t('dentist', 'clinic', 'Dental clinic', '歯科医院', ['Shiroi Dental', 'Smile Dental Clinic', 'Aozora Dental'], { shop: 0.5, door: 1, lobby: 0.3 }, { dt: LOCAL, mode: 'dental',
  look: { wallCol: '#f4f8f8', floor: 'I_VINYL', floorCol: '#e8f0f0', accent: '#4ab8c8', amb: 1.2 },
  say: 'A reception window, slippers by the door, a dental chair glimpsed behind a frosted screen.' });
t('doctor', 'clinic', "Doctor's office", '内科クリニック', ['Mori Clinic', 'Sakuragi Internal Medicine', 'Hinata Family Clinic'], { shop: 0.4, door: 1, lobby: 0.3 }, { dt: LOCAL, mode: 'gp',
  look: { wallCol: '#f2f4f0', floor: 'I_VINYL', floorCol: '#e4e8e0', accent: '#5aa860', amb: 1.15 },
  say: 'A waiting room with a fish tank and old magazines. A number board pings softly.' });
t('privateclinic', 'clinic', 'Private clinic', 'クリニック', ['Clinic Lumen', 'Aoyama Skin Clinic', 'Kōsei Medical'], { shop: 0.3, door: 0.4, lobby: 0.5 }, { dt: LUX, mode: 'private',
  look: { wallCol: '#f4f0ea', floor: 'I_MARBLE', floorCol: '#f0ece6', accent: '#c8a888', amb: 1.05, light: '#fff4e4' },
  say: 'Cream sofas, orchids, a receptionist who speaks very softly. The consultation rooms are hidden behind wood panels.' });
t('tattooremoval', 'clinic', 'Tattoo removal clinic', 'タトゥー除去', ['Clear Skin Laser', 'Fresh Start Clinic', 'ERASE'], { shop: 0.2, door: 0.3, lobby: 0.2 }, { dt: { ...UNDER, upscale: 1 }, mode: 'laser',
  look: { wallCol: '#f8f8f8', floor: 'I_VINYL', floorCol: '#eeeeee', accent: '#29d8ff', amb: 1.2 },
  say: 'A treatment bed, a laser on an arm, goggles on a hook. Before-and-after photos line the wall.' });
t('gym', 'gym', 'Private gym', 'パーソナルジム', ['IRON TEMPLE', 'Gym Kinniku', 'FORM 24', 'Lift Lab'], { shop: 0.5, shutter: 0.4, garage: 0.3, door: 0.4 }, { dt: { ...BUSY, alt: 1 }, mode: 'weights', min: [5, 7],
  look: { wallCol: '#c8c8c4', floor: 'I_RUBBER', floorCol: '#3a3a3c', accent: '#f0c020', amb: 1.05, light: '#f4f8ff' },
  say: 'Squat racks, a dumbbell wall, a mirror the length of the room. Someone has left chalk on the bar.' });
t('boxing', 'gym', 'Boxing gym', 'ボクシングジム', ['Kobushi Boxing', 'Arakawa Boxing Club', 'SOUTHPAW GYM'], { shutter: 0.6, garage: 0.6, shop: 0.2, door: 0.3 }, { dt: { ...LOCAL, alt: 1.6, industrial: 1, harbor: 1 }, mode: 'boxing', min: [6, 8],
  look: { wallCol: '#c8c0b0', floor: 'I_RUBBER', floorCol: '#4a4a48', accent: '#c83030', amb: 1, light: '#f4f0e4', decals: ['poster', 'notice'] },
  say: 'A ring with grey ropes, heavy bags swinging, a round timer that buzzes every three minutes.' });
t('yoga', 'gym', 'Yoga studio', 'ヨガスタジオ', ['Studio Prana', 'Kūki Yoga', 'Lotus Room'], { shop: 0.4, door: 0.5 }, { dt: { ...FASHION, residential: 1 }, mode: 'yoga', min: [5, 6],
  look: { wallCol: '#f4ece0', floor: 'I_WOODFLOOR', floorCol: '#d8c0a0', accent: '#8aa878', amb: 0.95, light: '#ffe8c8' },
  say: 'Rolled mats, cork blocks, a singing bowl. It smells of incense and warm wood.' });
t('phonerepair', 'service', 'Phone repair shop', 'スマホ修理', ['FixPoint', 'Screen Doctor', 'Mobile Kōbō'], { shop: 0.8, door: 0.5 }, { dt: BUSY, mode: 'phone',
  look: { wallCol: '#f4f4f4', floor: 'I_VINYL', floorCol: '#e8e8e8', accent: '#29a8ff', amb: 1.2 },
  say: 'Cases and cables on a pegboard. A technician levers a cracked screen off with a guitar pick.' });
t('computers', 'store', 'Computer shop', 'パソコンショップ', ['PC DEPOT KAI', 'Bit & Byte', 'Akiba Parts House'], { shop: 0.7 }, { dt: BUSY, mode: 'computers', min: [5, 6],
  look: { wallCol: '#e8eaec', floor: 'I_VINYL', floorCol: '#dde0e2', accent: '#29a8ff', amb: 1.2 },
  say: 'Graphics cards in boxes, used laptops with hand-written specs, a bin of mice for 300 yen.' });
t('camerarepair', 'service', 'Camera repair shop', 'カメラ修理', ['Lens Doctor', 'Shutter Works', 'Tanaka Camera Repair'], { shop: 0.3, door: 0.5, shutter: 0.2 }, { dt: OLD, mode: 'camera',
  look: { wallCol: '#e8e0d0', floor: 'I_VINYL', floorCol: '#d8d0c0', accent: '#2a2a2a', amb: 1.05, light: '#fff0d8' },
  say: 'A workbench of tiny screwdrivers, a camera opened like a watch, lenses in labelled bags.' });
t('florist', 'store', 'Flower shop', '花屋', ['Hana-ya Komorebi', 'Bloom & Stem', 'Flower Shop Asagao'], { shop: 0.8, door: 0.3 }, { dt: LOCAL, mode: 'flowers', min: [3.6, 4.5],
  look: { wallCol: '#e8ece0', floor: 'I_CONCRETE', floorCol: '#a8aca0', accent: '#5a8a4a', amb: 1.05, light: '#fff8ec' },
  say: 'Buckets of tulips, chrysanthemums and eucalyptus. A cooler hums with roses behind the glass.' });
t('petshop', 'store', 'Pet shop', 'ペットショップ', ['Pet Shop Wanwan', 'Paws & Whiskers', 'Animal Garden'], { shop: 0.6 }, { dt: { ...BUSY, residential: 1, suburb: 1 }, mode: 'pets', min: [5, 6],
  look: { wallCol: '#f4f2ea', floor: 'I_VINYL', floorCol: '#eae6dc', accent: '#f0a020', amb: 1.2 },
  say: 'Puppies asleep in glass rooms, a wall of fish tanks bubbling, bags of food stacked high.' });
t('bookstore', 'store', 'Bookstore', '書店', ['Bunkadō', 'Shiori Books', 'Page & Lamp', 'Kinoko Shoten'], { shop: 1, wood: 0.3 }, { dt: LOCAL, mode: 'books', min: [4, 6],
  look: { wallCol: '#f0ece2', floor: 'I_VINYL', floorCol: '#e0dcd2', accent: '#3a6a4a', amb: 1.15 },
  say: 'New paperbacks face-out on tables, a staff pick card in looping handwriting.' });
t('stationery', 'store', 'Stationery shop', '文房具店', ['Bunbōgu Iroha', 'Ink & Paper', 'Kami no Mori'], { shop: 0.7, wood: 0.2 }, { dt: LOCAL, mode: 'stationery', min: [4, 5],
  look: { wallCol: '#f8f6f0', floor: 'I_WOODFLOOR', floorCol: '#d8c4a4', accent: '#d84a3a', amb: 1.15 },
  say: 'Pens in every colour sorted into tubs, a test pad covered in scribbles, washi tape on spindles.' });
t('furniture', 'store', 'Furniture store', '家具店', ['Mokume Furniture', 'Room & Grain', 'Kagu-ya'], { shop: 0.4, garage: 0.3 }, { dt: { ...FASHION, suburb: 1 }, mode: 'furniture', min: [7, 8],
  look: { wallCol: '#f0ece4', floor: 'I_WOODFLOOR', floorCol: '#c8a878', accent: '#6a5a4a', amb: 1.1, light: '#fff0dc' },
  say: 'Sofas, a dining table set for four, lamps glowing on side tables. Little cards say "please sit".' });
t('electronics', 'store', 'Electronics store', '家電量販店', ['DENKI BIG', 'Volt Camera', 'Sakura Denki'], { shop: 0.8 }, { dt: BUSY, mode: 'electronics', min: [7, 8],
  look: { wallCol: '#f4f4f4', floor: 'I_VINYL', floorCol: '#eceeee', accent: '#d8262e', amb: 1.3 },
  say: 'A wall of televisions all showing the same nature film. Rice cookers on a long table. A jingle repeats.' });
t('supermarket', 'store', 'Supermarket', 'スーパー', ['Super Hinode', 'Marumi Market', 'Fresh Yamato'], { shop: 0.7, konbini: 0.4 }, { dt: LOCAL, mode: 'super', min: [7.4, 8.4],
  look: { wallCol: '#f4f4f0', floor: 'I_VINYL', floorCol: '#eae8e2', accent: '#2a8a48', amb: 1.3 },
  say: 'Vegetables under misters, bentō marked down at eight, a fish counter with ice and lemons.' });
t('discount', 'store', 'Discount megastore', 'ディスカウントストア', ['CHAOS MART', 'Treasure Jungle', 'Yasu-Yasu Mart'], { shop: 0.5 }, { dt: NIGHT, mode: 'discount', min: [8, 9],
  look: { wallCol: '#f4e8c8', floor: 'I_VINYL', floorCol: '#e8e0d0', accent: '#f0c020', amb: 1.25, light: '#fff4e0' },
  say: 'Shelves to the ceiling: costumes, massage chairs, snacks, luxury bags. Hand-drawn POP signs everywhere, a theme song on repeat.' });
t('hundred', 'store', '100-yen shop', '100円ショップ', ['Daily 100', 'Hyakuen Plaza', 'ONE COIN'], { shop: 0.9 }, { dt: LOCAL, mode: 'hundred', min: [5, 7],
  look: { wallCol: '#f8f8f4', floor: 'I_VINYL', floorCol: '#f0f0ea', accent: '#e8382e', amb: 1.3 },
  say: 'Storage boxes, kitchen tools, phone stands and party goods. Everything is 110 yen with tax.' });
t('konbini', 'konbini', 'Convenience store', 'コンビニ', null, { konbini: 6 }, {});

// ================================================================ food and drink
t('burger1', 'food', 'Burger restaurant', 'ハンバーガー', ['Golden Bun', 'BURGER KAIJU', 'Burger Hinode'], { food: 1, shop: 0.4 }, { dt: BUSY, mode: 'burger', min: [5, 7],
  look: { wallCol: '#f4e8d0', floor: 'I_TERRAZZO', floorCol: '#e8dcc8', accent: '#d8262e', accent2: '#f0c020', amb: 1.25, light: '#fff4e0' },
  say: 'Trays clatter, a fryer beeps, a screen flips through set menus. The fries are very salty.' });
t('chicken', 'food', 'Fried chicken shop', 'フライドチキン', ['Crispy Hen', 'KARA-AGE KING', 'Bucket Chicken'], { food: 0.8, shop: 0.3 }, { dt: BUSY, mode: 'chicken', min: [5, 6],
  look: { wallCol: '#f4ecdc', floor: 'I_VINYL', floorCol: '#e8dcc8', accent: '#c82820', amb: 1.2 },
  say: 'Buckets of fried chicken, a bowl of coleslaw, a biscuit with honey. It smells of pepper and hot oil.' });
t('burger2', 'food', 'Flame-grilled burger bar', 'バーガー', ['FLAME KING', 'Broiler Crown', 'Charcoal Crown Burger'], { food: 0.6 }, { dt: BUSY, mode: 'burger', min: [5, 7],
  look: { wallCol: '#3a2a20', floor: 'I_CHECKER', floorCol: '#c8c0b0', accent: '#f08a1f', accent2: '#1d4fbf', amb: 1.05, light: '#ffd8a0' },
  say: 'A flame grill roars behind the counter. The burgers are huge and stacked with onion rings.' });
t('rice burger', 'food', 'Japanese burger shop', '和風バーガー', ['Hana Burger', 'Teri Bun', 'Rice Burger Hinata'], { food: 0.35, shop: 0.12 }, { dt: LOCAL, mode: 'burger', min: [4.5, 6],
  look: { wallCol: '#f0ece0', floor: 'I_WOODFLOOR', floorCol: '#c8a878', accent: '#2a7a3a', accent2: '#c82820', amb: 1.15, light: '#fff0d8' },
  say: 'Teriyaki burgers made to order, rice-bun burgers, a slice of tomato thick as a coaster.' });
t('ramenbooth', 'restaurant', 'Solo booth ramen shop', '一蘭式ラーメン', ['Ramen Hitori', 'Tonkotsu Focus', 'Ramen Kabegiwa'], { food: 0.8 }, { dt: NIGHT, v: 0, mode: 'booths',
  say: 'Fill in the order sheet: richness, garlic, firmness. A bamboo blind lifts and a bowl appears. You never see the cook.' });
t('ramen', 'restaurant', 'Ramen shop', 'ラーメン', null, { food: 1.6, wood: 0.6 }, { dt: { ...BUSY, alt: 1.4 }, v: 0 });
t('sushi', 'food', 'Sushi restaurant', '寿司', ['Sushi Kotobuki', 'Sushidokoro Umi', 'Edomae Kaze'], { food: 0.7, wood: 1 }, { dt: { ...LUX, oldtown: 1.4, seaside: 1.4 }, mode: 'sushi', min: [4, 6],
  look: { wall: 'WOOD', wallCol: '#d8c4a0', floor: 'I_TILE_WHITE', floorCol: '#e8e4dc', accent: '#2a2a2a', amb: 1, light: '#fff0d8' },
  say: 'A hinoki counter, a glass case of fish on ice. The chef presses rice with two fingers and says nothing.' });
t('kaiten', 'food', 'Conveyor-belt sushi', '回転寿司', ['Sushi-Go-Round Maru', 'Kaiten Umi-maru', 'Belt Sushi Nami'], { food: 0.8 }, { dt: BUSY, mode: 'kaiten', min: [5, 7],
  look: { wallCol: '#f4f0e4', floor: 'I_VINYL', floorCol: '#e8e0d0', accent: '#1d4fbf', amb: 1.2 },
  say: 'Plates circle past on the belt, colour-coded by price. A tap at the tea tap, hot water, green powder.' });
t('yakiniku', 'food', 'Korean BBQ restaurant', '焼肉', ['Yakiniku Hōseki', 'Seoul Grill', 'Bulgogi House Han'], { food: 0.8, wood: 0.3 }, { dt: NIGHT, mode: 'bbq', min: [5, 7],
  look: { wall: 'WOOD', wallCol: '#4a3428', floor: 'I_TILE_WHITE', floorCol: '#8a8078', accent: '#c82820', amb: 0.9, light: '#ffd8a0' },
  say: 'Every table has a grill and a duct hanging over it. Marinated short rib sizzles, kimchi in little dishes.' });
t('curry', 'food', 'Japanese curry shop', 'カレー', ['Curry House Kogane', 'Katsu Curry Hayashi', 'Curry no Mise Sun'], { food: 0.9, shop: 0.2 }, { dt: BUSY, mode: 'counter', min: [3.6, 5],
  look: { wallCol: '#f4e8c8', floor: 'I_VINYL', floorCol: '#e0d0b0', accent: '#d88a1f', amb: 1.15, light: '#fff0d0' },
  say: 'Thick brown curry over rice, a pork cutlet on top, pickles in a jar on the counter. Spice level 1 to 10.' });
t('udon', 'food', 'Udon restaurant', 'うどん', ['Sanuki Udon Taira', 'Udon Kotohira', 'Teuchi Udon Mugi'], { food: 0.8, wood: 0.8 }, { dt: LOCAL, mode: 'udon', min: [4.5, 6],
  look: { wall: 'WOOD', wallCol: '#c8a878', floor: 'I_TILE_WHITE', floorCol: '#d8d0c0', accent: '#2a3a5a', amb: 1.1, light: '#fff0d8' },
  say: 'Take a tray, slide along the rail: noodles, tempura, a scoop of tenkasu, then pay at the end.' });
t('yakitori', 'restaurant', 'Yakitori restaurant', '焼き鳥', ['Tori Kemuri', 'Yakitori Hinokuchi', 'Torihana'], { food: 0.9, wood: 1.2 }, { dt: NIGHT, v: 1, mode: 'yakitori',
  say: 'Skewers over binchōtan, smoke curling up into the extractor. Tsukune with egg yolk, salt or tare.' });
t('kissaten', 'cafe', 'Kissaten', '喫茶店', null, { food: 0.65, wood: 0.8 }, { dt: OLD, v: 0 });
t('chaincafe', 'cafe', 'Coffee chain café', 'カフェ', ['Hilltop Roast', 'Daily Grind Co.', 'Green Apron Coffee'], { food: 1, shop: 0.5, lobby: 0.3 }, { dt: BUSY, v: 1, mode: 'chain',
  look: { wallCol: '#e8e0d0', floor: 'I_WOODFLOOR', floorCol: '#a88a68', accent: '#1f6a48', amb: 1.05, light: '#ffe8c8' },
  say: 'Your name misspelled on a cup. Laptops on every table, a seasonal frozen drink on the menu board.' });
t('thirdwave', 'cafe', 'Specialty coffee stand', 'スペシャルティコーヒー', ['Still Water Coffee', 'Single Origin Sora', 'POUR & STILL'], { food: 0.8, shop: 0.5 }, { dt: FASHION, v: 2, mode: 'third',
  look: { wallCol: '#ffffff', floor: 'I_CONCRETE', floorCol: '#d8d8d4', accent: '#4a8ab8', amb: 1.15, light: '#ffffff' },
  say: 'A white counter, a scale, a gooseneck kettle. The barista weighs your beans to a tenth of a gram.' });
t('matcha', 'cafe', 'Matcha café', '抹茶カフェ', ['Matcha Kōen', 'Uji Garden Tea', 'Chaya Midori'], { food: 0.45, wood: 0.55 }, { dt: { ...OLD, upscale: 1.4 }, v: 0, mode: 'matcha',
  look: { wall: 'WOOD', wallCol: '#d8c8a8', floor: 'I_TATAMI', floorCol: '#ffffff', accent: '#5a8a3a', amb: 1, light: '#fff0d8' },
  say: 'Bright green tea whisked in a bowl, warabi-mochi on a slate, a little hourglass for the steeping.' });
t('bubbletea', 'food', 'Bubble tea shop', 'タピオカ', ['TAPI TAPI', 'Pearl Moon Tea', 'Boba Lab'], { food: 0.45, shop: 0.4 }, { dt: { ...STREET, neon: 2.5 }, mode: 'boba', min: [3.4, 4],
  look: { wallCol: '#f8e8f0', floor: 'I_TERRAZZO', floorCol: '#f4ece8', accent: '#ff8ad8', amb: 1.2, light: '#fff0f8' },
  say: 'Brown sugar milk tea with tapioca pearls, sugar level 0 to 100 percent. A queue of school kids.' });
t('donuts', 'food', 'Donut shop', 'ドーナツ', ['Halo Donuts', 'Glaze Theory', 'Ring Ring Donuts'], { food: 0.6, shop: 0.5 }, { dt: BUSY, mode: 'donuts', min: [3.6, 5],
  look: { wallCol: '#fff0e4', floor: 'I_CHECKER', floorCol: '#f0e0d8', accent: '#e8457a', amb: 1.2, light: '#fff4e8' },
  say: 'Rows of donuts under glass: chocolate, strawberry, a chewy ring of little dough balls. Free coffee refills.' });
t('bakery', 'food', 'Bakery', 'パン屋', ['Boulangerie Mugi', 'Pan no Ki', 'Bakery Komugi', 'Croissant Tsuki'], { food: 0.8, shop: 0.8, wood: 0.4 }, { dt: LOCAL, mode: 'bakery', min: [3.6, 5],
  look: { wall: 'I_SLATS', wallCol: '#e8d8bc', floor: 'I_TILE_WHITE', floorCol: '#d8c8b0', accent: '#a86a3a', amb: 1.15, light: '#ffe8c8' },
  say: 'Take a tray and tongs. Melon bread, curry bread, a baguette still crackling. The oven door bangs.' });
t('pizza', 'food', 'Pizza restaurant', 'ピッツェリア', ['Pizzeria Vesuvio Kōen', 'Forno Rosso', 'Kamado Rosso'], { food: 0.7 }, { dt: { ...FASHION, mixed: 1 }, mode: 'pizza', min: [5, 7],
  look: { wall: 'BRICK_RED', wallCol: '#e8c8b0', floor: 'I_TERRAZZO', floorCol: '#d8ccb8', accent: '#2a7a3a', amb: 1, light: '#ffd8a0' },
  say: 'A tiled dome oven glowing orange. The pizzaiolo spins dough over a marble bench dusted with flour.' });
t('kebab', 'food', 'Kebab shop', 'ケバブ', ['Istanbul Kebab', 'Doner House Ali', 'Kebab Crescent'], { food: 0.25, shop: 0.12 }, { dt: { ...NIGHT, alt: 2 }, mode: 'kebab', min: [3, 4],
  look: { wallCol: '#f4e8d8', floor: 'I_TILE_WHITE', floorCol: '#d8d0c4', accent: '#c82820', amb: 1.2 },
  say: 'A cone of meat turns on the spit. Chicken or beef, yoghurt or hot sauce. Three stools at a shelf.' });
t('dessert', 'food', 'Dessert café', 'スイーツカフェ', ['Pâtisserie Hoshi', 'Sweets Atelier Ribbon', 'Parfait Garden'], { food: 0.8, shop: 0.5 }, { dt: FASHION, mode: 'dessert', min: [4, 6],
  look: { wallCol: '#f8ecee', floor: 'I_MARBLE', floorCol: '#f4eeee', accent: '#e8a0b8', amb: 1.15, light: '#fff4f0' },
  say: 'Tall parfaits, a fluffy pancake stack wobbling as it arrives, strawberry shortcake in the case.' });
t('izakaya', 'restaurant', 'Izakaya', '居酒屋', null, { food: 1.4, wood: 1.3 }, { dt: { ...NIGHT, oldtown: 1.4, shotengai: 1.4 }, v: 1 });
t('teishoku', 'restaurant', 'Set-meal diner', '定食屋', null, { food: 0.9, wood: 0.6 }, { dt: { ...LOCAL, office: 2 }, v: 2 });

// ================================================================ bars and the underground
t('techno', 'club', 'Underground techno club', 'テクノクラブ', ['Club SUBDUCT', 'BUNKER 0', 'Club Undertow', 'CONCRETE PULSE'], { food: 0.3, shop: 0.2, shutter: 0.5, garage: 0.4 }, { dt: UNDER, v: 0, mode: 'techno',
  look: { wall: 'I_CONCRETE', wallCol: '#5a5a5a', floor: 'I_CONCRETE', floorCol: '#4a4a4a', amb: 0.35, light: '#ff2a2a', neon: '#ff2a2a' } });
t('club', 'club', 'Nightclub', 'クラブ', null, { food: 0.5, shop: 0.4 }, { dt: NIGHT, v: 0 });
t('clublounge', 'club', 'Club lounge', 'クラブラウンジ', ['Club Kairo', 'Club Zero Hour', 'Velour'], { food: 0.4, shop: 0.2 }, { dt: NIGHT, v: 1 });
t('punkbar', 'bar', 'Punk bar', 'パンクバー', ['Bar Safety Pin', 'NO FUTURE', 'Spit & Sawdust', 'Bar Riot Girl'], { food: 0.5, shutter: 0.5 }, { dt: UNDER, v: 1, mode: 'punk',
  look: { wallCol: '#2a2a2a', floor: 'I_CHECKER', floorCol: '#8a8a8a', accent: '#e8382e', amb: 0.65, light: '#ffb8a0', decals: ['sticker', 'stickers', 'tag', 'graffiti', 'flyer'] },
  say: 'Every surface is stickered. A jukebox of 7-inches, cheap shōchū highballs, a bartender with a mohawk.' });
t('listening', 'bar', 'Listening bar', 'リスニングバー', ['Bar Needle Drop', 'Audio Room Kanade', 'Tube & Horn'], { food: 0.5, wood: 0.4, shutter: 0.2 }, { dt: { ...UNDER, upscale: 1.4 }, v: 2, mode: 'listening',
  say: 'Two huge horn speakers, a valve amplifier glowing amber, records in floor-to-ceiling shelves. Talk quietly.' });
t('jazzbar', 'bar', 'Jazz bar', 'ジャズバー', ['Jazz Kissa Aozora', 'Bar Coltrane Kōji', 'Jazz Spot Komichi'], { food: 0.5, wood: 0.5 }, { dt: { ...NIGHT, oldtown: 1 }, v: 0, mode: 'jazz',
  say: 'A small stage with an upright piano and a double bass laid on its side. Smoke in the lamplight.' });
t('hiddenbar', 'bar', 'Hidden bar', '隠れ家バー', ['Bar Behind', 'The Back Door', 'Bar Kakurega', 'Speakeasy No Name'], { shutter: 1, door: 0.5 }, { dt: { ...NIGHT, ...UNDER }, v: 0, mode: 'hidden',
  say: 'Through the shutter, a tiny bar no wider than a train car. Leather stools, a bartender cutting clear ice by hand.' });
t('cocktail', 'bar', 'Cocktail lounge', 'カクテルラウンジ', ['Bar Midnight Ferry', 'Lounge Amber', 'Bar Nocturne', 'Bar Sango'], { food: 0.6, lobby: 0.2, hotel: 0.4 }, { dt: { ...NIGHT, upscale: 2 }, v: 0, mode: 'cocktail' });
t('standbar', 'bar', 'Standing bar', '立ち飲み', null, { food: 0.7, wood: 0.6 }, { dt: { ...OLD, office: 1.4, neon: 1.2 }, v: 1 });
t('bar', 'bar', 'Bar', 'バー', null, { food: 1, wood: 0.5 }, { dt: NIGHT, v: 0 });
t('tattoo', 'salon', 'Tattoo studio', 'タトゥースタジオ', ['Irezumi Kōbō Ryū', 'Black Lotus Tattoo', 'INK & IRON', 'Studio Horimono'], { shop: 0.4, shutter: 0.6, door: 0.5 }, { dt: UNDER, mode: 'tattoo',
  look: { wallCol: '#2a2a2c', floor: 'I_CHECKER', floorCol: '#c8c8c8', accent: '#c82820', amb: 0.85, light: '#fff0e0' },
  say: 'Flash sheets of koi and peonies cover the walls. A machine buzzes behind a black curtain.' });
t('records', 'store', 'Vinyl record store', 'レコード店', ['Groove Ward', 'Disc Junction', 'Wax Museum', 'Spin Cycle Records'], { shop: 0.8, shutter: 0.4, walkup: 0.2 }, { dt: UNDER, mode: 'records', min: [4, 5],
  look: { wallCol: '#e8e0cc', floor: 'I_WOODFLOOR', floorCol: '#a88a68', accent: '#2a2a2a', amb: 1, light: '#fff0d8', decals: ['poster', 'flyer'] },
  say: 'Bins of records by genre: city pop, jazz, hardcore, techno. A listening deck with headphones on a hook.' });
t('livehouse', 'stage', 'Underground music venue', 'ライブハウス', ['Live House Bunker-9', 'Basement Antenna', 'Attic Zero', 'Club Q-Bit'], { food: 0.3, shutter: 0.4, garage: 0.5 }, { dt: UNDER, mode: 'live', min: [6, 9],
  look: { wallCol: '#1a1a1a', floor: 'I_CONCRETE', floorCol: '#3a3a3a', accent: '#ff3b6b', amb: 0.4, light: '#ff8a4a', decals: ['sticker', 'stickers', 'flyer', 'tag'] },
  say: 'A low stage, a drum kit with a taped-up bass drum, stacked amps. Flyers for tonight: four bands, 2,500 yen with a drink.' });
t('graffiti', 'store', 'Graffiti supply shop', 'グラフィティ用品', ['Spray Daily', 'Nozzle King', 'CAP & CAN'], { shop: 0.3, shutter: 0.5 }, { dt: UNDER, mode: 'spray', min: [3.6, 5],
  look: { wallCol: '#e8e8e4', floor: 'I_CONCRETE', floorCol: '#8a8a84', accent: '#ff3b6b', amb: 1.05, decals: ['graffiti', 'tag', 'stickers'] },
  say: 'A wall of spray cans in every shade, caps sorted in drawers, black books and markers by the till.' });
t('cameras', 'store', 'Vintage camera store', '中古カメラ', ['Lens & Film', 'Camera no Kura', 'Silver Halide'], { shop: 0.5, wood: 0.3 }, { dt: { ...OLD, alt: 2 }, mode: 'cameras', min: [3.6, 5],
  look: { wallCol: '#e8e4d8', floor: 'I_VINYL', floorCol: '#d0ccc0', accent: '#2a2a2a', amb: 1.1, light: '#fff4e0' },
  say: 'Rangefinders and SLRs behind glass, lenses in a long case, film in a fridge. Each has a typed tag.' });
t('retrogames', 'store', 'Retro game shop', 'レトロゲーム', ['Super Pocket', '8-BIT DEN', 'Game Ruins', 'Cartridge Graveyard'], { shop: 0.7, walkup: 0.2 }, { dt: { ...UNDER, neon: 2.5 }, mode: 'games', min: [4, 5],
  look: { wallCol: '#f0ece0', floor: 'I_VINYL', floorCol: '#d8d4c8', accent: '#d8262e', amb: 1.15 },
  say: 'Cartridges in plastic sleeves, boxed consoles stacked high, a CRT running a demo loop.' });
t('manga', 'store', 'Manga store', '漫画専門店', ['Manga no Mori', 'Comic Kitsune', 'Panel & Page'], { shop: 0.8 }, { dt: { ...BUSY, neon: 2.5 }, mode: 'manga', min: [4, 5],
  look: { wallCol: '#f8f4ec', floor: 'I_VINYL', floorCol: '#ece8de', accent: '#f08a1f', amb: 1.25 },
  say: 'Shelves floor to ceiling, shrink-wrapped volumes, hand-drawn recommendation cards with tiny portraits.' });
t('animegoods', 'store', 'Anime merchandise store', 'アニメグッズ', ['Otaku Box', 'Figure Planet', 'Kawaii Vault', 'Gacha Garden'], { shop: 0.8 }, { dt: { ...BUSY, neon: 3 }, mode: 'figures', min: [4, 5],
  look: { wallCol: '#f4f0f8', floor: 'I_VINYL', floorCol: '#eae6f0', accent: '#ff4fd8', amb: 1.25 },
  say: 'Figures in lit cases, acrylic stands, rows of capsule-toy machines by the door.' });
t('gallery', 'gallery', 'Independent art gallery', 'ギャラリー', ['Gallery Sōko', 'White Cube Kōji', 'Room 6', 'Space Ma'], { shop: 0.5, garage: 0.5, shutter: 0.3, door: 0.4 }, { dt: CREATIVE, mode: 'art',
  say: 'Large canvases on white walls, a typed list of works by the door. Red dots mean sold.' });
t('zines', 'store', 'Zine shop', 'ZINEショップ', ['Paper Cut Press', 'Staple Club', 'Riso Room'], { shop: 0.3, shutter: 0.3, walkup: 0.2 }, { dt: UNDER, mode: 'zines', min: [3.4, 4.5],
  look: { wallCol: '#f4f0e4', floor: 'I_WOODFLOOR', floorCol: '#b89a78', accent: '#ff5a5a', amb: 1.05, decals: ['flyer', 'poster', 'sticker'] },
  say: 'Photocopied zines on a long table, a risograph printer smelling of soy ink, prints pegged on a line.' });
t('cds', 'store', 'Second-hand CD store', '中古CD', ['CD Garage', 'Jewel Case', 'Disc Kōbō'], { shop: 0.5, walkup: 0.2 }, { dt: UNDER, mode: 'cds', min: [3.6, 5],
  look: { wallCol: '#e8e8e4', floor: 'I_VINYL', floorCol: '#d8d8d4', accent: '#1d4fbf', amb: 1.15 },
  say: 'Racks of CDs with obi strips, 100-yen bins, a wall of idol singles. Japanese pressings with bonus tracks.' });
t('hardcore', 'store', 'Hardcore record store', 'ハードコア専門店', ['Mosh Pit Records', 'D-BEAT DISCS', 'Crust & Patch'], { shop: 0.2, shutter: 0.4, walkup: 0.3 }, { dt: UNDER, mode: 'records', min: [3.4, 4.5],
  look: { wallCol: '#1a1a1a', floor: 'I_CONCRETE', floorCol: '#4a4a4a', accent: '#e8e4dc', amb: 0.8, decals: ['flyer', 'sticker', 'stickers', 'tag'] },
  say: 'Seven-inches in hand-labelled bins, patches, studded belts. A demo tape plays at full volume.' });
t('vintage2', 'vintage', 'Antique shop', '骨董品店', null, { shop: 0.5, wood: 0.55, shutter: 0.2 }, { dt: OLD, v: 1 });
t('vintage3', 'vintage', 'Records and books', '古本・レコード', null, { shop: 0.6, wood: 0.4 }, { dt: UNDER, v: 2 });

// ================================================================ entertainment
t('karaoke', 'booths', 'Karaoke box', 'カラオケ', ['Karaoke Utahime', 'Karaoke Starlight', 'SING SING BOX', 'Karaoke Mic Drop'], { shop: 0.6, food: 0.4, lobby: 0.2 }, { dt: NIGHT, mode: 'karaoke', min: [6, 8],
  look: { wall: 'I_WALLPAPER', wallCol: '#3a2a5a', floor: 'I_CARPET', floorCol: '#2a2a4a', accent: '#c44fff', amb: 0.7, light: '#d8b8ff' },
  say: 'Reception with a drinks bar and tambourines. Down the corridor, rooms with sofas, a huge screen and two microphones.' });
t('pachinko', 'parlor', 'Pachinko parlour', 'パチンコ', ['PACHINKO GOLDEN', 'Marumaru Hall', 'Slot & Pachi Ōji', 'PARLOR SUPER LUCK'], { shop: 0.6, food: 0.2 }, { dt: NIGHT, mode: 'pachinko', min: [6, 9],
  look: { wallCol: '#f4e8c8', floor: 'I_CARPET', floorCol: '#8a2a3a', accent: '#f0c020', amb: 1.3, light: '#fff4e0' },
  say: 'Rows of machines rattling with silver balls, lights spinning, a roar like rain on a tin roof.' });
t('arcade', 'arcade', 'Game centre', 'ゲームセンター', ['Game Center PIXELIA', 'Game Spot Comet', 'Amusement Hoshi', 'Game Plaza NEO'], { shop: 1.2 }, { dt: { ...NIGHT, neon: 3 }, v: 0 });
t('netcafe', 'booths', 'Internet café', 'ネットカフェ', ['Net Café Kaikan', 'Cyber Den', 'NET ROOM 24'], { shop: 0.4, walkup: 0.3, lobby: 0.2 }, { dt: NIGHT, mode: 'netcafe', min: [6, 8],
  look: { wallCol: '#d8dce0', floor: 'I_LOOP', floorCol: '#3a4a5a', accent: '#29d8ff', amb: 0.85 },
  say: 'Rows of booths with reclining seats and PCs. A drink bar, a shower ticket machine, someone snoring.' });
t('mangacafe', 'booths', 'Manga café', '漫画喫茶', ['Manga Kissa Tsundoku', 'Comic Lounge Hon', 'Manga Station'], { shop: 0.4, walkup: 0.3 }, { dt: NIGHT, mode: 'mangacafe', min: [6, 8],
  look: { wallCol: '#e8e4d8', floor: 'I_LOOP', floorCol: '#5a4a3a', accent: '#f08a1f', amb: 0.95 },
  say: 'Thirty thousand volumes on the shelves, flat-seat booths, free soft-serve ice cream.' });
t('esports', 'arcade', 'Gaming centre', 'ゲーミングセンター', ['E-SPORTS ARENA KAI', 'Frag Hall', 'Respawn Room'], { shop: 0.4 }, { dt: { ...NIGHT, neon: 2.5 }, v: 1, mode: 'esports',
  look: { wallCol: '#1a1a2a', floor: 'I_CARPET', floorCol: '#1a1a2a', accent: '#29d8ff', amb: 0.6, light: '#b8d8ff' } });
t('bowling', 'parlor', 'Bowling alley', 'ボウリング', ['Star Bowl', 'Strike Lanes Ōji', 'Pin Palace'], { shop: 0.3, dept: 0.5, garage: 0.3 }, { dt: { ...BUSY, suburb: 1 }, mode: 'bowling', min: [9, 16],
  look: { wallCol: '#2a2a4a', floor: 'I_LOOP', floorCol: '#4a4a8a', accent: '#ff4fd8', amb: 1.0, light: '#e8e8ff' },
  say: 'Lanes polished like glass, the crash of pins, rental shoes in cubbies, a score screen over each lane.' });
t('poolhall', 'parlor', 'Pool hall', 'ビリヤード', ['Billiards Eight', 'Cue Club Yoru', 'Pool Bar Rack'], { shop: 0.3, shutter: 0.3, walkup: 0.2 }, { dt: NIGHT, mode: 'pool', min: [6, 7],
  look: { wall: 'WOOD', wallCol: '#4a3428', floor: 'I_CARPET', floorCol: '#2a3a2a', accent: '#2a6a3a', amb: 0.55, light: '#ffe8c0' },
  say: 'Green tables under low lamps, cues in a rack, the click of balls and a bad jukebox.' });
t('mahjong', 'parlor', 'Mahjong parlour', '雀荘', ['Janso Hatsu', 'Mahjong Ryūō', 'Jansō Ton-Nan'], { shop: 0.3, walkup: 0.5, shutter: 0.2 }, { dt: { ...NIGHT, oldtown: 1.4 }, mode: 'mahjong', min: [5, 6],
  look: { wallCol: '#e8e0c8', floor: 'I_LOOP', floorCol: '#3a5a3a', accent: '#2a7a3a', amb: 0.95, light: '#fff0d0' },
  say: 'Automatic tables shuffle tiles with a rumble. Ashtrays, cold tea, regulars who barely look up.' });
t('cinema', 'stage', 'Cinema', '映画館', ['Cinema Hoshikage', 'Mini Theatre Kū', 'Shibuya Cine Lumière'], { shop: 0.2, dept: 0.5, lobby: 0.3 }, { dt: { ...BUSY, alt: 1.6 }, mode: 'cinema', min: [7, 11],
  look: { wall: 'I_CARPET', wallCol: '#5a1a2a', floor: 'I_CARPET', floorCol: '#3a1a2a', accent: '#c82840', amb: 0.4, light: '#ffd8b0' },
  say: 'Red seats in rows, a screen glowing grey, the smell of caramel popcorn. The trailers are about to start.' });
t('lovehotel', 'lounge', 'Love hotel', 'ラブホテル', ['Hotel Venus', 'Hotel Palm Chapel', 'HOTEL ROMANCE', 'Hotel Fantasia'], { hotel: 1.4, shop: 0.1 }, { dt: { entertainment: 4, neon: 1.4, alt: 1, mixed: 0.4, _: 0.1 }, mode: 'lovehotel', min: [5, 6],
  look: { wall: 'I_WALLPAPER', wallCol: '#e8a8c8', floor: 'I_CARPET', floorCol: '#6a2a4a', accent: '#ff4fd8', amb: 0.8, light: '#ffc8e8' },
  say: 'A wall of lit room photos: pick one, press the button, take the key from the little hatch. No faces.' });
t('hostclub', 'lounge', 'Host club', 'ホストクラブ', ['Club Prince Ōji', 'ACE OF HEARTS', 'Club Eternal'], { food: 0.3, shop: 0.2 }, { dt: { entertainment: 4, neon: 1.2, _: 0.05 }, mode: 'host', min: [6, 8],
  look: { wall: 'I_WALLPAPER', wallCol: '#1a1a2a', floor: 'I_MARBLE', floorCol: '#2a2a2a', accent: '#c8a050', amb: 0.65, light: '#fff0d0' },
  say: 'Black and gold, mirrored walls, a champagne tower waiting to be poured. Portraits of the top hosts by the door.' });
t('hostessclub', 'lounge', 'Hostess club', 'キャバクラ', ['Club Rosé', 'Lounge Cinderella', 'Club Ivory'], { food: 0.3, shop: 0.2 }, { dt: { entertainment: 4, neon: 1.2, _: 0.05 }, mode: 'hostess', min: [6, 8],
  look: { wall: 'I_WALLPAPER', wallCol: '#e8d8e8', floor: 'I_CARPET', floorCol: '#4a2a4a', accent: '#ff8ad8', amb: 0.75, light: '#ffd8e8' },
  say: 'White leather sofas, chandeliers, a menu of drinks with no prices. A karaoke screen in the corner.' });
t('livevenue', 'stage', 'Live music venue', 'ライブハウス', ['Live Spot Meteor', 'CLUB CRAWL', 'Showboat Kōen'], { food: 0.3, shop: 0.2 }, { dt: NIGHT, mode: 'live', min: [7, 10],
  look: { wallCol: '#1a1a1a', floor: 'I_CONCRETE', floorCol: '#2a2a2a', accent: '#29d8ff', amb: 0.4, light: '#ff4fd8', decals: ['poster', 'flyer'] },
  say: 'A proper stage with lighting trusses, a bar at the back, a merch table with tour shirts.' });

// ================================================================ offices and services
t('jpoffice', 'office', 'Company office', 'オフィス', ['Daiwa Shōji Co.', 'Tōto Denkō K.K.', 'Hinode Kōgyō Co.', 'Sakura Trading', 'Fuji Giken Co.', 'Tōhō Sangyō K.K.'], { lobby: 1.2, door: 0.6, walkup: 0.3 }, { dt: WORK, mode: 'corporate',
  look: { wallCol: '#eceae4', floor: 'I_LOOP', floorCol: '#5a6068', accent: '#1d4fbf', amb: 1.2, light: '#f4f8ff' },
  say: 'Desks pushed together in islands, a section chief at the window end, a whiteboard with everyone\'s whereabouts.' });
t('startup', 'office', 'Tech startup office', 'スタートアップ', ['Hyperloop Labs', 'Kumo.ai', 'Pivot & Co.', 'Moonshot Kabushiki'], { lobby: 0.6, shutter: 0.3, garage: 0.4, door: 0.4 }, { dt: CREATIVE, mode: 'startup',
  look: { wallCol: '#f4f4f2', floor: 'I_CONCRETE', floorCol: '#b8b8b4', accent: '#29d8a0', amb: 1.15 },
  say: 'Standing desks, a beanbag pit, a ping-pong table nobody uses. A sticky-note wall about "growth".' });
t('fashionstudio', 'studio', 'Fashion design studio', 'デザインスタジオ', ['Atelier Nami', 'Pattern Room', 'Studio Shiro'], { shop: 0.2, shutter: 0.3, garage: 0.3, door: 0.3 }, { dt: CREATIVE, mode: 'fashion',
  say: 'Cutting tables with paper patterns, dress forms in calico, rolls of fabric along the wall.' });
t('recording', 'studio', 'Recording studio', 'レコーディングスタジオ', ['Studio Echo Chamber', 'Kōon Studio', 'Sound Lab B'], { shutter: 0.4, garage: 0.3, door: 0.4, walkup: 0.2 }, { dt: CREATIVE, mode: 'recording',
  say: 'A mixing desk with a hundred faders, a window into the live room, a drum kit under blankets.' });
t('photostudio', 'studio', 'Photography studio', '撮影スタジオ', ['Studio Flash', 'White Sweep', 'Photo Studio Hikari'], { shutter: 0.4, garage: 0.6, door: 0.3 }, { dt: CREATIVE, mode: 'photo',
  say: 'A paper backdrop sweeps down to the floor, softboxes on stands, a laptop tethered to a camera.' });
t('architect', 'office', "Architect's office", '建築設計事務所', ['Atelier Kenchiku', 'Form & Void', 'Studio Line'], { shop: 0.3, shutter: 0.3, door: 0.4 }, { dt: CREATIVE, mode: 'architect',
  look: { wallCol: '#f4f4f0', floor: 'I_CONCRETE', floorCol: '#c8c8c4', accent: '#2a2a2a', amb: 1.15 },
  say: 'White card models of buildings on every flat surface, plans pinned up, a laser cutter in the corner.' });
t('adagency', 'office', 'Advertising agency', '広告代理店', ['Spark & Mill Creative', 'Big Idea Inc.', 'Agency Hachi'], { lobby: 0.6, door: 0.3 }, { dt: WORK, mode: 'agency',
  look: { wallCol: '#f8f8f6', floor: 'I_WOODFLOOR', floorCol: '#c8a878', accent: '#ff3b6b', amb: 1.15 },
  say: 'Mood boards, award trophies on a shelf, a meeting room with storyboards for a soft drink commercial.' });
t('realestate', 'service', 'Real estate agency', '不動産屋', ['Sumai Real Estate', 'Home Navi', 'Ōkini Fudōsan', 'Ieya Realty'], { shop: 0.6, door: 0.45 }, { dt: LOCAL, mode: 'realestate',
  look: { wallCol: '#f4f4f0', floor: 'I_VINYL', floorCol: '#e4e4e0', accent: '#2a8a48', amb: 1.2 },
  say: 'Floor plans taped to the window: 1K, 6 tatami, 7 minutes from the station, key money one month.' });
t('university', 'classroom', 'University classroom', '大学教室', ['Kōyō University Annex', 'Seiran University Hall B', 'Meiwa College Room 304'], { lobby: 0.3, door: 0.3 }, { dt: { ...WORK, mixed: 1 }, mode: 'lecture', min: [7, 8],
  say: 'Rows of desks bolted down, a blackboard with half-erased equations, a projector humming.' });
t('language', 'classroom', 'Language school', '語学学校', ['Hello Academy', 'Lingo Tokyo', 'Eikaiwa Bridge', 'Speak Up School'], { shop: 0.4, lobby: 0.4, walkup: 0.3, door: 0.3 }, { dt: BUSY, mode: 'language',
  say: 'A small room, a round table, flash cards. "How was your weekend?" written on the whiteboard.' });
t('artschool', 'classroom', 'Art school', '美術学校', ['Art Atelier Kōbō', 'Sketch Academy', 'Bigaku Art School'], { shutter: 0.3, garage: 0.3, walkup: 0.2, door: 0.3 }, { dt: CREATIVE, mode: 'art',
  say: 'Easels in a circle around a plaster bust. Charcoal dust on everything, a sink full of brushes.' });
t('hotelreception', 'lobby', 'Hotel reception', 'ホテルフロント', ['Hotel Kōyō Inn', 'Business Hotel Sunrise Kō', 'Hotel Hoshizuki', 'Hotel Sakura Tower'], { hotel: 2, lobby: 0.4 }, { dt: BUSY, v: 0, mode: 'hotel',
  say: 'A front desk with a little bell, room keys on cards, a rack of sightseeing leaflets.' });
t('capsule', 'booths', 'Capsule hotel', 'カプセルホテル', ['Capsule Inn Sleeptight', 'Pod Hotel Kayu', 'Pod Hotel Mayu'], { hotel: 1.2, walkup: 0.2, lobby: 0.2 }, { dt: { ...NIGHT, office: 1.2 }, mode: 'capsule', min: [5, 7],
  look: { wallCol: '#f4f4f4', floor: 'I_VINYL', floorCol: '#e4e4e4', accent: '#f08a1f', amb: 1, light: '#f4f8ff' },
  say: 'Two tiers of white pods, each with a blind, a light and a little TV. Lockers and slippers at the entrance.' });
t('koban', 'service', 'Police box', '交番', null, { door: 0.3, shop: 0.15 }, { dt: BUSY, mode: 'police', min: [3.6, 4.5],
  look: { wallCol: '#eceeee', floor: 'I_VINYL', floorCol: '#dde0e2', accent: '#1d3f8f', amb: 1.15 },
  say: 'A desk, a big local map, a lost-property ledger. The officer is out on patrol; a sign says to ring the number.' });
t('post', 'service', 'Post office', '郵便局', null, { shop: 0.4, lobby: 0.4, door: 0.3 }, { dt: LOCAL, mode: 'post',
  look: { wallCol: '#f4f4f2', floor: 'I_VINYL', floorCol: '#e4e4e0', accent: '#d8262e', amb: 1.2 },
  say: 'Take a number. Counters for mail, savings and insurance. Cardboard boxes for sale in three sizes.' });
t('bank', 'service', 'Bank', '銀行', ['Kōyō Bank', 'Hinode Trust Bank', 'Kōsei Bank', 'Kawabe Shinkin'], { lobby: 0.8, shop: 0.3 }, { dt: WORK, mode: 'bank',
  look: { wallCol: '#f0ece4', floor: 'I_TERRAZZO', floorCol: '#d8d4cc', accent: '#1d4fbf', amb: 1.15 },
  say: 'ATMs by the door, a waiting area with soft chairs, tellers behind a long counter with a number display.' });
t('embassy', 'service', 'Embassy', '大使館', ['Embassy of the Republic of Valdoria', 'Consulate of Estoria', 'Embassy of the Kingdom of Norvalla'], { lobby: 0.15 }, { dt: { upscale: 3, towers: 1, office: 1, _: 0.02 }, mode: 'embassy',
  look: { wallCol: '#f0ece4', floor: 'I_MARBLE', floorCol: '#e8e4dc', accent: '#c8a050', amb: 1.1 },
  say: 'A security gate, a portrait of a head of state you do not recognise, visa forms in three languages.' });
t('coworking', 'office', 'Co-working office', 'コワーキング', ['WorkHub Kōen', 'Desk & Co.', 'The Commons', 'BASE CAMP'], { lobby: 0.6, shop: 0.4, door: 0.4 }, { dt: CREATIVE, mode: 'cowork',
  look: { wallCol: '#f4f2ee', floor: 'I_WOODFLOOR', floorCol: '#b89a78', accent: '#f0a020', amb: 1.15, light: '#fff0dc' },
  say: 'Long shared tables, phone booths, a coffee machine with a queue. Everyone has headphones on.' });
t('warehouse', 'workshop', 'Warehouse', '倉庫', ['Kaigan Logistics No. 3', 'Tōkai Warehousing', 'Minato Butsuryū', 'Harbour Freight Depot'], { garage: 2 }, { dt: { harbor: 3, port: 3, industrial: 2, _: 0.5 }, mode: 'warehouse',
  say: 'Pallet racking to the roof, shrink-wrapped stock, a forklift parked with its forks down.' });
t('carworkshop', 'workshop', 'Car workshop', '自動車整備工場', ['Mori Motors', 'Garage Hayate', 'Auto Service Kaneko'], { garage: 1.4, shutter: 0.6 }, { dt: { industrial: 2, harbor: 1.4, suburb: 1.4, residential: 0.8, alt: 1, _: 0.5 }, mode: 'garage', min: [5.5, 7],
  say: 'A car up on a lift with its wheels off, tool chests, an oil drain, a radio playing enka.' });
t('bikeshop', 'workshop', 'Bicycle shop', '自転車屋', ['Cycle Shop Hayashi', 'Rinrin Cycle', 'Bike Kōbō'], { shutter: 0.8, shop: 0.3 }, { dt: LOCAL, mode: 'bikes', min: [3.6, 5],
  say: 'Mamachari bicycles in rows, inner tubes hanging from hooks, a tub of water for finding punctures.' });
t('factoryfloor', 'workshop', 'Workshop', '町工場', ['Kaneko Seisakusho', 'Precision Works Ōta', 'Yamada Kinzoku'], { garage: 1, shutter: 1 }, { dt: { industrial: 3, harbor: 1, oldtown: 1, shotengai: 0.8, residential: 0.6, alt: 0.8, _: 0.4 }, mode: 'machines', min: [4.5, 6],
  say: 'A lathe and a milling machine, swarf on the floor, a calendar from a bearing supplier.' });
t('storage', 'workshop', 'Storage room', '倉庫', ['Storage', 'Stockroom', 'Back store'], { shutter: 1.2, garage: 0.5 }, { dt: {}, mode: 'storage', say: 'Shelves of boxes, a folded table, old shop fittings under a dust sheet.' });
t('loftapt', 'home', 'Industrial loft', 'ロフト', null, { garage: 0.4, shutter: 0.4 }, { dt: CREATIVE, mode: 'loft', min: [6, 7] });

// ---- shops of one trade (their fixtures are recipes for retail.js)
t('toyshop', 'store', 'Toy and character shop', 'おもちゃ', ['Toy Box Kirin'], { shop: 0.5 }, { dt: BUSY, mode: 'toys', min: [5, 6], fx: { wall: 'plush peg goods', mid: 'plushisland gondola', feat: 'name', desk: 'white', mann: '' },
  look: { wallCol: '#fdf4e4', floorCol: '#f0ead8', accent: '#e8502a', amb: 1.2 },
  say: 'Spinning tops, plush animals, plastic bricks. A train goes round and round above the till.' });
t('cosmetics', 'store', 'Cosmetics shop', 'コスメ', ['Beauty Lab Hana'], { shop: 0.7 }, { dt: FASHION, mode: 'cosm', min: [4.4, 5.5], fx: { wall: 'cosm mirror', mid: 'cosmisland', feat: 'name lightbox', desk: 'white', mann: '' },
  look: { wallCol: '#fbeef0', floorCol: '#f2e8e8', accent: '#d8628a', amb: 1.2 },
  say: 'Lipsticks in order of colour, a mirror with a ring of bulbs, cotton pads for trying things on.' });
t('optician', 'store', 'Optician', 'メガネ', ['Glasses Mori'], { shop: 0.7, door: 0.2 }, { dt: BUSY, mode: 'glasses', min: [4, 5], fx: { wall: 'glasses', mid: 'glassestable', feat: 'name', desk: 'white', mann: '' },
  look: { wallCol: '#f4f6f6', floorCol: '#dcdad4', accent: '#1a5a9a', amb: 1.2 },
  say: 'Frames in rows on lit shelves, a letter chart at the back, a machine that puffs air at your eye.' });
t('kimono', 'store', 'Kimono shop', '呉服', ['Kimono Aoi'], { wood: 0.45, shop: 0.15 }, { dt: { ...OLD, upscale: 1.4 }, mode: 'kimono', min: [3.8, 5], fx: { wall: 'bolts', mid: 'oaktable kimonostand', feat: 'name noren', desk: 'wood', mann: '' },
  look: { wall: 'I_PLASTER', wallCol: '#e8dcc4', floor: 'I_TATAMI', floorCol: '#d8d0a0', accent: '#5a2a4a', amb: 0.98, light: '#ffeccc' },
  say: 'Bolts of silk on dark shelves, one kimono spread on its stand like wings.' });
t('kitchenware', 'store', 'Knife and kitchenware shop', '刃物・道具', ['Kitchen Tools Kaji'], { wood: 0.45, shop: 0.2, shutter: 0.15 }, { dt: OLD, mode: 'knives', min: [3.6, 5], fx: { wall: 'knives oakshelf', mid: 'oaktable vitrine', feat: 'name', desk: 'wood', mann: '' },
  look: { wall: 'WOOD', wallCol: '#a88460', floor: 'I_CONCRETE', floorCol: '#a8a49a', accent: '#2a2a2a', amb: 1 },
  say: 'Blue-steel knives by length, iron kettles, copper graters. A whetstone lies in its tray of water.' });
t('teashop', 'store', 'Tea merchant', 'お茶', ['Tea Merchant Ochi'], { wood: 0.55, shop: 0.2 }, { dt: OLD, mode: 'tea', min: [3.6, 4.5], fx: { wall: 'tins', mid: 'oaktable', feat: 'name noren', desk: 'wood', mann: '' },
  look: { wall: 'WOOD', wallCol: '#8a6a48', floor: 'WOOD', floorCol: '#7a5a3c', accent: '#2a6a3a', amb: 0.95, light: '#ffe8c4' },
  say: 'Rows of dark tins, a roasting drum turning by the door, a cup of hojicha handed over the counter.' });
t('wagashi', 'store', 'Traditional sweet shop', '和菓子', ['Sweets Kawara'], { wood: 0.65, shop: 0.2 }, { dt: OLD, mode: 'sweets', min: [3.4, 4.5], fx: { wall: 'oakshelf', mid: 'sweetcase', feat: 'name noren', desk: 'wood', mann: '' },
  look: { wall: 'I_PLASTER', wallCol: '#ece2cc', floor: 'I_CONCRETE', floorCol: '#b8b0a0', accent: '#8a2a3a', amb: 1.02, light: '#ffeccc' },
  say: 'Bean-paste sweets shaped like this week\'s flowers. The old wooden moulds hang on the wall.' });
t('liquor', 'store', 'Sake shop', '酒屋', ['Sakaya Kura'], { wood: 0.8, shop: 0.5, shutter: 0.4 }, { dt: OLD, mode: 'sake', min: [3.8, 5], fx: { wall: 'sake sake fridge', mid: 'crates oaktable', feat: 'name', desk: 'wood', mann: '' },
  look: { wall: 'WOOD', wallCol: '#8a6844', floor: 'I_CONCRETE', floorCol: '#9a948a', accent: '#1a4a7a', amb: 0.98, light: '#ffe8c8' },
  say: 'Big brown bottles with brushed labels, plastic beer crates, a corner where the regulars drink standing up.' });
t('greengrocer', 'store', 'Greengrocer', '八百屋', ['Yaoya Maru'], { wood: 0.7, shop: 0.5, shutter: 0.6 }, { dt: LOCAL, mode: 'veg', min: [3.6, 4.5], fx: { wall: 'vegtiers', mid: 'vegtable', feat: 'name bulbs', desk: 'wood', mann: '' },
  look: { wallCol: '#e8e4d4', floor: 'I_CONCRETE', floorCol: '#a09a8e', accent: '#2a7a3a', amb: 1.1, light: '#fff0d0' },
  say: 'Radishes as long as an arm, tomatoes in blue baskets, prices on torn cardboard.' });
t('fishmonger', 'store', 'Fishmonger', '魚屋', ['Uoya Hama'], { wood: 0.5, shop: 0.4, shutter: 0.6 }, { dt: { ...LOCAL, oldtown: 2.6, harbor: 2 }, mode: 'fish', min: [3.6, 4.5], fx: { wall: 'fridge oakshelf', mid: 'icetable', feat: 'name bulbs', desk: 'steel', mann: '' },
  look: { wall: 'I_TILE', wallCol: '#e4ecee', floor: 'I_CONCRETE', floorCol: '#8a8e90', accent: '#1a5a9a', amb: 1.15, light: '#f0f8ff' },
  say: 'Mackerel, squid and a whole tuna head on crushed ice. The floor is always wet.' });
t('butcher', 'store', 'Butcher', '肉屋', ['Nikuya Ushi'], { wood: 0.4, shop: 0.5, shutter: 0.4 }, { dt: LOCAL, mode: 'meat', min: [3.6, 4.5], fx: { wall: 'fridge', mid: 'meatcase', feat: 'name', desk: 'steel', mann: '' },
  look: { wall: 'I_TILE', wallCol: '#f2ece8', floor: 'I_VINYL', floorCol: '#dcd4cc', accent: '#b8202a', amb: 1.2 },
  say: 'Thin-sliced beef in paper, and croquettes fried while you wait: the queue is for the croquettes.' });
t('dagashi', 'store', 'Penny-sweet shop', '駄菓子屋', ['Dagashi Momo'], { wood: 0.3, shutter: 0.15, shop: 0.1 }, { dt: OLD, mode: 'dagashi', min: [3.2, 4], fx: { wall: 'oakshelf goods', mid: 'candytable', feat: 'name bulbs', desk: 'wood', mann: '' },
  look: { wall: 'WOOD', wallCol: '#a07850', floor: 'I_CONCRETE', floorCol: '#a8a298', accent: '#e85a2a', amb: 1, light: '#ffe8c0' },
  say: 'Ten-yen corn puffs, squid in a plastic jar, lucky-dip strings. The owner has sold sweets to three generations.' });
t('pottery', 'store', 'Pottery shop', '陶器', ['Utsuwa Kama'], { wood: 0.5, shop: 0.2 }, { dt: OLD, mode: 'pottery', min: [3.6, 4.5], fx: { wall: 'pots', mid: 'pottable', feat: 'name', desk: 'wood', mann: '' },
  look: { wall: 'I_PLASTER', wallCol: '#ddd2bc', floor: 'WOOD', floorCol: '#8a6a4a', accent: '#5a6a72', amb: 0.98, light: '#ffeccc' },
  say: 'Rice bowls, no two the same, stacked in straw. Please mind your rucksack.' });
t('altar', 'store', 'Incense and altar shop', '仏具・お香', ['Incense Hall Rin'], { wood: 0.4, shop: 0.2 }, { dt: { oldtown: 2, shotengai: 1, _: 0.1 }, mode: 'incense', min: [3.6, 5], fx: { wall: 'tins oakshelf', mid: 'vitrine oaktable', feat: 'name noren', desk: 'wood', mann: '' },
  look: { wall: 'WOOD', wallCol: '#5a3a28', floor: 'WOOD', floorCol: '#6a4a34', accent: '#c8a040', amb: 0.8, light: '#ffdca8' },
  say: 'Sandalwood smoke, bronze bells, candles by weight. Someone rings a bell once, to hear how long it lasts.' });
t('tackle', 'store', 'Fishing tackle shop', '釣具', ['Tackle Wave'], { shop: 0.3, shutter: 0.3 }, { dt: { seaside: 3, harbor: 2, _: 0.15 }, mode: 'tackle', min: [4, 5], fx: { wall: 'peg goods', mid: 'gondola', feat: 'name', desk: 'wood', mann: '' },
  look: { wallCol: '#e4ecf0', floorCol: '#c8ccd0', accent: '#1a6a9a', amb: 1.15 },
  say: 'Lures like jewellery, rods in a rack, a tide table and a fridge you would rather not open: live bait.' });
t('bikeroom', 'workshop', 'Residents\' bicycle room', '駐輪場', ['Bicycle room'], { hall: 0.9 }, { dt: {}, mode: 'bikes', min: [3.6, 5], say: 'Forty bicycles, thirty of them ridden. Stickers with flat numbers on every mudguard.' });

// ================================================================ building features
t('walkup', 'walkup', 'Apartment building', 'マンション', ['Maison Kaede', 'Heights Sakura', 'Corpo Hinode', 'Residence Kasumi', 'Villa Tsutsuji'], { walkup: 3, hall: 1 }, {});
t('neonstair', 'walkup', 'Neon-lit stairwell', 'ネオン階段', ['Building Neo', 'Daiichi Leisure Bldg.', 'Pink Tower'], { walkup: 1.2 }, { dt: NIGHT, mode: 'neon' });
t('vending', 'vending', 'Vending machine corner', '自販機コーナー', null, { hall: 0.4, shutter: 0.2, walkup: 0.4, door: 0.3 }, { dt: {}, mode: 'vend', min: [2.4, 3] });
t('sharedlaundry', 'laundry', 'Shared laundry room', '共用ランドリー', null, { hall: 1 }, { dt: {}, v: 1, mode: 'shared' });
t('reception', 'lobby', 'Building reception', '受付', null, { lobby: 1.4, hall: 0.4 }, { dt: WORK, v: 1 });
t('smoking', 'vending', 'Smoking room', '喫煙所', ['Smoking area', 'Smoking room'], { lobby: 0.15, hall: 0.2, door: 0.2 }, { dt: { office: 2, towers: 2, neon: 1.5, _: 0.5 }, mode: 'smoke', min: [2.4, 3] });
t('lobby', 'lobby', 'Office lobby', 'ロビー', null, { lobby: 2 }, { dt: WORK, v: 0 });
t('glasslift', 'lobby', 'Glass-lift atrium', 'ガラスエレベーター', ['Crystal Court', 'Lumière Tower', 'Prism Building'], { lobby: 0.6 }, { dt: LUX, v: 0, mode: 'glass' });
t('atrium', 'atrium', 'Department store', '百貨店', ['Hanamichi Department Store', 'Kōyō Department Store', 'Department Store Tsubaki'], { dept: 4 }, {});
t('vip', 'lounge', 'Private VIP lounge', 'VIPルーム', ['VIP ROOM AURUM', 'Members Only', 'The Velvet Room'], { food: 0.15, shop: 0.1 }, { dt: NIGHT, mode: 'vip', min: [5, 6],
  look: { wall: 'I_WALLPAPER', wallCol: '#2a1a1a', floor: 'I_CARPET', floorCol: '#3a1a1a', accent: '#c8a050', amb: 0.55, light: '#ffd8a0' },
  say: 'A rope at the door, a semicircle of velvet sofa, bottle service on ice, a window that looks out at nothing.' });

// ================================================================ homes
// (kind 'home' for houses and the ground floors of flats, 'apartment' for corridor units)
const HOMES = [
  ['family', 'Family home', '家族の家', { house: 4, unit: 2.4 }, LOCAL],
  ['oldhouse', 'Old wooden house', '古民家', { house: 2 }, OLD],
  ['sharehouse', 'Shared apartment', 'シェアハウス', { house: 1.2, unit: 1 }, { ...LOCAL, alt: 2 }],
  ['student', 'Student apartment', '学生アパート', { unit: 2.4, house: 0.2 }, LOCAL],
  ['studio', 'Small studio apartment', 'ワンルーム', { unit: 3 }, BUSY],
  ['y2k', 'Y2K-style apartment', 'Y2Kの部屋', { unit: 0.8, house: 0.2 }, STREET],
  ['rundown', 'Run-down apartment', 'ボロアパート', { unit: 1.2, house: 0.6 }, { ...OLD, industrial: 2, harbor: 1.4 }],
  ['condo', 'Modern luxury condo', '高級マンション', { unit: 1, house: 0.4 }, LUX],
  ['penthouse', 'Luxury penthouse', 'ペントハウス', { unit: 0.7 }, { mixed: 2, seaside: 2, residential: 0.8, suburb: 0.8, alt: 0.6, _: 0.3 }],
  ['rooftop', 'Rooftop apartment', '屋上の部屋', { unit: 0.5 }, STREET],
  ['suite', 'Hotel-style serviced suite', 'サービスアパート', { unit: 0.4 }, { towers: 3, office: 2, upscale: 2, _: 0.1 }],
  ['artist', "Artist's house", 'アトリエ付き住宅', { house: 0.5, unit: 0.3 }, CREATIVE],
  ['elderly', "Grandmother's house", 'おばあちゃんの家', { house: 1.2, unit: 0.5 }, OLD],
  ['gamer', "Gamer's room", 'ゲーマーの部屋', { unit: 0.8, house: 0.2 }, BUSY],
];
for (const [mode, label, jp, s, dt] of HOMES) t('home_' + mode, 'home', label, jp, null, s, { dt, mode });

t('hotelroom', 'hotelroom', 'Hotel room', '客室', null, { room: 3 }, { dt: {}, mode: 'suite' });

// ================================================================ upstairs
// What the storeys above the street are let to (floors.js): 'up' the mixed tenants of the
// narrow buildings (bars, parlours, salons, clinics, small shops), 'desk' an office block, 'sky'
// its top floor, 'floor' and 'dine' a department store's.
const UP = {
  up: { bar: 2.6, lounge: 1.4, karaoke: 1.5, netcafe: 0.8, mangacafe: 1, capsule: 0.4, mahjong: 1.6, poolhall: 0.7, esports: 0.5, clinic: 0.9, salon: 1.1, office: 0.7, studio: 0.6, classroom: 0.8, gym: 0.8, food: 0.35, yakiniku: 1.6, sushi: 1, restaurant: 0.9, izakaya: 2, yakitori: 1.4, cafe: 0.8, vintage: 0.7, records: 0.8, manga: 0.7, animegoods: 0.8, retrogames: 0.7, zines: 0.5, cds: 0.4, cameras: 0.4, gallery: 0.5, club: 0.25, stage: 0.2, clothing: 0.3 },
  desk: { office: 3, studio: 0.25, classroom: 0.2, clinic: 0.2 },
  sky: { cocktail: 4, jazzbar: 2, hiddenbar: 1, vip: 1, thirdwave: 0.6, sushi: 1.2 },
  floor: { clothing: 1.2, boutique: 1.6, basics: 1, jeweller: 1, watches: 0.8, stationery: 0.8, bookstore: 1, furniture: 0.8, electronics: 0.8, hundred: 0.4, animegoods: 0.4 },
  dine: { restaurant: 1.5, food: 1.2, cafe: 1.2, sushi: 2 },
};
for (const slot in UP) for (const x of ALL) {
  const w = UP[slot][x.id] ?? UP[slot][x.k];
  // (no drive-in trades above the street)
  if (w && x.mode !== 'burger' && x.mode !== 'kebab' && x.mode !== 'boba') x.s[slot] = w;
}

// ------------------------------------------------------------------------------------------
export const THEMES = ALL;
export const THEME = Object.fromEntries(ALL.map((x) => [x.id, x]));

// Pick a theme for a doorway: slot weights x district weights, among those that fit
// (fit(theme) checks the room size the doorway allows).
export function pickTheme(slot, dt, rng, fit = null) {
  const list = [];
  let tot = 0;
  for (const th of ALL) {
    const w0 = th.s[slot];
    if (!w0) continue;
    const dw = th.dt ? (th.dt[dt] ?? th.dt._ ?? (Object.keys(th.dt).length ? 0.3 : 1)) : 1;
    const w = w0 * dw;
    if (w <= 0 || (fit && !fit(th))) continue;
    list.push([th, w]);
    tot += w;
  }
  if (!list.length) return null;
  let r = rng.next() * tot;
  for (const [th, w] of list) { r -= w; if (r <= 0) return th; }
  return list[list.length - 1][0];
}
// a name for a themed venue (null: the layout names it)
export function themeName(th, rng) {
  return th.names && th.names.length ? th.names[Math.floor(rng.next() * th.names.length)] : null;
}
export function themeRng(v) { return new RNG((v.seed ^ 0x7e3e) >>> 0); }
