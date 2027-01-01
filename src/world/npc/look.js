// What the people look like. Clothes come from the pool of real pieces (src/wear/pool.js), as far
// as they hang in the closet just now (closet.js); a style says which cuts, labels and patterns
// belong to it, and an outfit is put together from one style's pieces so that the colours and
// patterns get on with each other, the layers suit the weather and the shoes suit the legs. The
// person inside gets a build, an age, a face, a skin tone and a hairstyle that go with the style.
// Which styles walk a street depends on its district and the hour (weights below; the population
// system passes them in).
import { SKIN_REF, flesh } from '../../wear/face.js';
import { ITEMS, CUTS } from '../../wear/index.js';
import { HAIR } from '../../wear/hair.js';
import { FACES } from '../../wear/face.js';
import { NB, BI, gaitOf } from './pose.js';
// hair is not straight on everybody: how many of those with a cut wear it wavy or curly, and how
const TEXTURE = { mop: [0.66, 'mopwave', 'mopcurl'], wolf: [0.45, 'wolfwave'], shag: [0.6, 'shagwave'], curtain: [0.22, 'mopwave'], crop: [0.1, 'coils'], spiky: [0.25, 'mopcurl'], long: [0.4, 'longwave'], longpart: [0.22, 'waves', 'longwave'], bob: [0.4, 'bobwave'], layers: [0.45, 'curly'], waves: [0.3, 'curly'], pixie: [0.2, 'wolfwave'] };

const hx = (s) => parseInt(s.replace('#', '').slice(-6), 16);
function pick(r, list) {
  let tot = 0;
  for (const [, w] of list) tot += w;
  let x = r() * tot;
  for (const [v, w] of list) { x -= w; if (x <= 0) return v; }
  return list[list.length - 1][0];
}
const one = (r, arr) => arr[Math.floor(r() * arr.length)];
// a colour with a slight random variation
function vary(r, h, k = 0.06) {
  const v = typeof h === 'number' ? h : hx(h), f = (c) => Math.max(0, Math.min(255, Math.round(c * (1 + (r() * 2 - 1) * k))));
  return (f((v >> 16) & 255) << 16) | (f((v >> 8) & 255) << 8) | f(v & 255);
}
// a skin tone as the shader wants it: how much of each colour of the painted skin is kept
const toneOf = (c) => { const q = flesh([c >> 16, (c >> 8) & 255, c & 255]); return [16, 8, 0].reduce((o, s, i) => o | (Math.min(255, Math.round((q[i] / SKIN_REF[i] / 1.25) * 255)) << s), 0); };

// from very fair to very dark; most lie in the warm middle, only a few are pale
const SKIN = [['#ebcab6', 0.7], ['#e6c0a4', 2.2], ['#dfb493', 3.6], ['#d6a580', 4.2], ['#ca9570', 3.4], ['#bd8660', 2.2], ['#ab7350', 1.2], ['#8f5e41', 0.7], ['#714832', 0.45], ['#543526', 0.3]];
const HAIR_NAT = [['#1b1716', 6], ['#281e19', 4], ['#3a2a20', 2.5], ['#54392a', 1.2], ['#735038', 0.5]];
const HAIR_DYE = [['#96693f', 3], ['#c09a62', 2], ['#dfcb9c', 1.4], ['#ebe5d8', 1], ['#bdb6b0', 0.9], ['#8a2f28', 1], ['#d98aa8', 0.8], ['#4058a8', 0.6], ['#6a4c9a', 0.6], ['#3e7a56', 0.35], ['#d27a3c', 0.5]];
const HAIR_OLD = [['#8f8d8a', 3], ['#b4b2ae', 3], ['#d6d4d0', 2], ['#2a2420', 1.5], ['#5a4a3e', 1]];

// ---------------------------------------------------------------- styles
// c: cuts and how much they belong to the style; b: its labels; p: how it takes to patterns;
// dark / plain: how much it wants dark or quiet pieces; out / hat / bag / belt / glass / neck /
// arms / legs: how often; jewel: necklaces, chains at the hip, wrists, rings, ears, piercings;
// tie: with a shirt; dress, skirt: of the women; hairs, faces; dye
const W = (s) => { const o = {}; for (const t of s.split(' ')) { const [k, v] = t.split(':'); o[k] = v === undefined ? 1 : +v; } return o; };
const B = (s) => new Set(s.split('|'));
const S = {
  street: {
    b: B('A Bathing Ape|Stüssy|Sp5der|Evisu|Roarguns|Project X Paris|Hellstar|Chrome Hearts|Alpha Industries|FUCT|Number Nine|Jaded London|Balenciaga|Carhartt|Carhartt WIP|KOI Footwear|Comme des Garçons|Vitaly|Martine Ali|The Great Frog|Justine Clenquet'),
    c: W('tee:2 boxy:3 ls:2 hoodie:4 hoodc:2 crew:2 tank baby:1.5 lsfit shirtss bomber:2 puffer:1.5 varsity:2 zip:3 zipc:2 track:1.5 jacket:1.5 leather:.6 vesthood:2 pvest baggy:3 huge:2 cargo:3 jeans:2 wsweat:2 sweat:1.5 jorts:2 shorts:1.5 mini:.7 midi:.5 hot:.4 skate:3 low:2 high:2 sock:1.5 clog:.6 boot:.7 cap:3 beanie:2 skull:2 bucket:2 glasses belt sling:2 tote backpack bag:.6 socks:2 gloves:.3 neck:3 chch:1.5 chain:2 keys:1.5 cuff:.5 brace:2 bangle ring:2 ear:2 pierce:.5 fless:.4 banda bandana chbelt:.5'),
    p: 1, out: 0.5, hat: 0.42, bag: 0.4, belt: 0.3, glass: 0.12, neck: 0.1, jewel: [0.35, 0.25, 0.2, 0.2, 0.25, 0.03], tie: 0, arms: 0.05, legs: 0.35, dress: 0.02, skirt: 0.25,
    age: [['teen', 1.5], ['young', 5], ['adult', 1.2]], sex: 0.42, dye: 0.3, m: W('twoblock:3 crop:2 curtain:2 wolf:2 shag mop buzz spiky:.7 afro:.4 sidepart:.5'), f: W('long:2 longpart:2 bob pony:1.5 bun layers:2 wolf:1.5 shag pixie hime:.6'),
  },
  alt: {
    b: B('Killstar|Tripp NYC|VampireFreaks|Disturbia|Minga London|Demonia|New Rock|Blackcraft|Affliction|UNIF|Lamoda|Rock Revival|Naked Wolfe|Dr. Martens|Funk Plus|Kreepsville 666|Mysticum Luna|Regal Rose|Dolls Kill|The Great Frog|Vitaly'),
    c: W('tee:2 boxy:1.5 ls:1.5 lsfit:3 baby:2 tank:3 corset:3 knit:2 vest hoodie:2 hoodc:1.5 crew shirt:.8 shirtc zip:2 zipc:2 leather:3 jacket coat:1.5 cardi cardic:1.5 track:.5 slim:3 huge:3 flare:2 baggy:1.5 cargo:1.5 capri:.5 jorts pleat:4 mini:3 midi:2 maxi:1.5 slip:2 mdress:2 maxid:2 hot:.6 plat:4 plats:3 knee:4 boot:3 boots:2 mary:3 furb:1.5 high:.7 skate:.6 skull:1.5 beanie beret bucket:.6 armw:4 gloves:2 legw:3 sockk:4 socks belt:3 glasses bag backpack neck:4 choker:4 chch:3 webcol:2 bolo:1.5 tie:1.5 banda:.4 chain:4 keys:3 cuff:4 brace:2 bangle ring:3 ear:3 pierce:3 chbelt:3 fless:3 bandana:.4'),
    p: 1.6, dark: 3, out: 0.4, hat: 0.14, bag: 0.3, belt: 0.65, glass: 0.1, neck: 0.55, jewel: [0.55, 0.5, 0.5, 0.5, 0.5, 0.3], tie: 0.35, arms: 0.4, legs: 0.7, dress: 0.16, skirt: 0.55,
    age: [['teen', 2], ['young', 5], ['adult', 0.5]], sex: 0.62, dye: 0.55, m: W('wolf:3 spiky:3 longpart:2 shag:2 curtain:2 buzz:.5'), f: W('hime:3 wolf:3 shag:2 long:3 twin:2 bob longpart layers:2 buns pixie'), goth: 0.6, ink: 0.4,
  },
  y2k: {
    b: B('Baby Phat|Juicy Couture|Miss Sixty|Von Dutch|Ed Hardy|Jaded London|Fiorucci|Evisu|KOI Footwear|UNIF|Minga London|Roberto Cavalli|JNCO|Christian Dior|Naked Wolfe|Versace|Gucci|Prada|Lamoda|Gallery Dept.|Rock Revival|Justine Clenquet|Martine Ali|Regal Rose|Serge DeNimes'),
    c: W('baby:4 tank:3 lsfit:2 corset tee boxy hoodc:2 zipc:4 zip:1.5 track:2 leather:1.5 jacket puffer:.8 pvest cardic:1.5 flare:4 baggy:2 huge jeans:1.5 cargo:1.5 wsweat:2 capri:2 mini:4 hot:2 pleat jorts:1.5 slip:2 mdress:1.5 furb:3 plats:2 knee:2 skate:1.5 low high:.7 flat boot:.5 loafer:.4 cap:4 bucket glasses:4 belt:4 bag:4 tote legw:2 socks neck:3 choker:1.5 chch:3 chain:1.5 keys:2 cuff:.8 brace:2 bangle:1.5 ring:2 ear:3 pierce chbelt:4 banda:.5 bandana:1.5 tie:.5 armw:.5 fless:.5'),
    p: 1.4, out: 0.4, hat: 0.3, bag: 0.55, belt: 0.65, glass: 0.4, neck: 0.25, jewel: [0.35, 0.3, 0.3, 0.3, 0.5, 0.08], tie: 0.1, arms: 0.05, legs: 0.35, dress: 0.12, skirt: 0.45,
    age: [['teen', 2], ['young', 5], ['adult', 0.6]], sex: 0.74, dye: 0.55, m: W('spiky:2 twoblock:2 curtain:2 wolf:2 crop buzz'), f: W('longpart:3 long:3 layers:4 waves:2 shag pony:2 twin buns bun'),
  },
  dark: {
    b: B('Rick Owens|Yohji Yamamoto|Undercover|Raf Simons|Helmut Lang|Number Nine|Balenciaga|Chrome Hearts|Maison Margiela|Comme des Garçons|Junya Watanabe|Jean Paul Gaultier|New Rock|Eytys|Hoorsenbuhs|Vitaly|The Great Frog|Martine Ali|Justine Clenquet|Mysticum Luna'),
    c: W('tee:2 boxy ls:2 lsfit:1.5 tank:2 shirt:2 shirtss knit:2 knitc corset vestk crew hoodie leather:3 bomber:3 coat:3 parka:2 blazer:2 zip:1.5 zipc jacket:1.5 cardi slim:2 slacks:3 cargo:2 jeans:1.5 baggy flare maxi:2 midi:2 mdress maxid slip boot:4 boots:2 plat:2 high:2 loafer:1.5 low sock clog beanie skull glasses:2 belt scarf gloves bag:.5 tote sling neck:3 chch:2 choker:.7 bolo chain:2 keys:2 cuff:1.5 brace:2 bangle:2 ring:3 ear:2 pierce chbelt:.7 fless tie:.7'),
    p: 0.6, dark: 6, out: 0.65, hat: 0.12, bag: 0.25, belt: 0.3, glass: 0.18, neck: 0.25, jewel: [0.4, 0.25, 0.3, 0.4, 0.3, 0.08], tie: 0.15, arms: 0.05, legs: 0.2, dress: 0.12, skirt: 0.3,
    age: [['young', 5], ['adult', 2.5]], sex: 0.45, dye: 0.2, m: W('longpart:3 curtain:2 crop:2 buzz:2 wolf:2 sidepart'), f: W('hime:2 bob:3 longpart:3 pixie:2 bun:2 long:2'), ink: 0.15,
  },
  vintage: {
    b: B('Kapital|Evisu|Vintage|Dickies|Vivienne Westwood|Fiorucci|Hysteric Glamour|Marithé + François Girbaud|Miss Sixty|Stüssy|Jean Paul Gaultier|Gianni Versace|Junya Watanabe|Dr. Martens|Carhartt|The Great Frog|Justine Clenquet|Serge DeNimes'),
    c: W('tee:2 boxy ls:2 baby lsfit shirt:2 shirtss:3 shirtc knit:3 knitc:2 crew:2 vestk:2 vest:2 cardi:3 cardic:2 jacket:3 leather:2 coat:1.5 varsity:2 zip track flare:2 jeans:3 slacks:2 baggy cargo:.7 jorts:1.5 shorts midi:3 maxi:3 mini pleat mdress:2 maxid slip loafer:3 mary:2 boot:2 low:2 clog high skate:.5 beret:3 bucket:2 cap glasses:2 belt:2 scarf:2 bag tote:3 backpack socks:2 neck:2 bolo:2 tie:2 chain keys:1.5 cuff:.6 brace bangle:1.5 ring:2 ear:2 bandana banda fless:.3'),
    p: 1.6, out: 0.45, hat: 0.25, bag: 0.5, belt: 0.35, glass: 0.25, neck: 0.15, jewel: [0.2, 0.12, 0.2, 0.25, 0.25, 0], tie: 0.2, arms: 0, legs: 0.35, dress: 0.14, skirt: 0.5,
    age: [['young', 5], ['adult', 2], ['teen', 0.5]], sex: 0.55, dye: 0.25, m: W('mop:3 shag:2 curtain:2 sidepart:2 crop longpart afro:.5'), f: W('waves:2 bob layers:2 pixie:2 wolf long bun pony longpart shag:2'),
  },
  skate: {
    b: B('JNCO|Osiris|Etnies|Dickies|FUCT|Stüssy|Tripp NYC|Rock Revival|Carhartt WIP|Von Dutch|Affliction|Funk Plus|Vitaly|Serge DeNimes'),
    c: W('tee:4 boxy:2 ls:3 hoodie:4 crew:2 tank baby zip:3 jacket bomber:.6 shirtss:1.5 shirt:.6 huge:4 baggy:4 cargo:2 jeans:1.5 jorts:4 shorts:2 slacks:.6 sweat skate:6 low:2 high:1.5 beanie:3 skull:2 cap:3 bucket belt:2 backpack:2 sling socks:3 armw:.3 neck:2 chch chain:4 keys:3 cuff:1.5 brace ring ear pierce tie:.7 fless bandana banda:.5'),
    p: 1, out: 0.3, hat: 0.5, bag: 0.3, belt: 0.45, glass: 0.04, neck: 0.08, jewel: [0.25, 0.42, 0.2, 0.15, 0.15, 0.08], tie: 0.12, arms: 0.05, legs: 0.5, dress: 0, skirt: 0.1, board: 0.4,
    age: [['teen', 3], ['young', 4]], sex: 0.25, dye: 0.3, m: W('shag:3 mop:2 curtain:2 crop buzz spiky wolf longpart'), f: W('longpart:2 wolf:3 long pony shag:2 pixie'), ink: 0.12,
  },
  oversized: {
    b: B('Balenciaga|Roarguns|Evisu|Yohji Yamamoto|Helmut Lang|Kapital|Stüssy|Raf Simons|Carhartt WIP|Undercover|Eytys|Vitaly|Justine Clenquet|Martine Ali|Serge DeNimes'),
    c: W('boxy:5 ls:2 tee:2 hoodie:3 crew:3 knit:2 shirtss:2 shirt:2 coat:2 parka:2 blazer:1.5 jacket:2 bomber:2 zip:1.5 cardi:2 huge:3 baggy:4 cargo:2 wsweat:3 slacks:2 jorts maxi midi skate:2 low:2 clog:2 sock:2 loafer:2 boot high bucket:2 cap beanie tote:3 sling:2 glasses socks neck:2 chch:.7 chain:1.2 keys:1.2 brace ring:1.5 ear:2 bandana:.3'),
    p: 0.5, plain: 1.5, out: 0.5, hat: 0.25, bag: 0.45, belt: 0.1, glass: 0.18, neck: 0.03, jewel: [0.2, 0.14, 0.1, 0.15, 0.2, 0.02], tie: 0, arms: 0, legs: 0.2, dress: 0.05, skirt: 0.25,
    age: [['young', 5], ['adult', 1.5], ['teen', 1]], sex: 0.5, dye: 0.25, m: W('twoblock:3 mop:2 curtain:2 wolf crop:2'), f: W('bob:2 bun:3 long:2 longpart:2 layers pixie pony'),
  },
  casual: {
    b: B('Dickies|Carhartt WIP|Stüssy|Lamoda|Miss Sixty|Fiorucci|Kapital|Etnies|Helmut Lang|Marithé + François Girbaud|KOI Footwear|Alpha Industries|Juicy Couture|Prada|Justine Clenquet|Serge DeNimes|Vitaly'),
    c: W('tee:4 ls:3 boxy:2 tank baby:2 lsfit:3 shirt:3 shirtc:2 shirtss:2 knit:3 knitc:2 crew:3 hoodie:2 vestk cardi:2 cardic:2 jacket:3 zip:2 zipc bomber coat:2 parka puffer:2 blazer track:.6 jeans:5 slacks:2 baggy:1.5 flare:2 slim:2 cargo sweat shorts jorts capri midi:2.5 maxi:2 mini mdress:2 maxid low:4 skate:2 high:2 loafer:2 boot:1.5 mary flat:2 sock cap beanie bucket beret glasses:2 belt tote:4 bag:3 backpack:3 sling scarf socks:2 neck:1.5 brace ring ear:2 keys:.4 tie:.2'),
    p: 0.35, plain: 3, out: 0.5, hat: 0.12, bag: 0.5, belt: 0.15, glass: 0.18, neck: 0.03, jewel: [0.12, 0.03, 0.12, 0.1, 0.2, 0], tie: 0.04, arms: 0, legs: 0.15, dress: 0.1, skirt: 0.32,
    age: [['teen', 0.6], ['young', 4], ['adult', 4], ['older', 0.6]], sex: 0.52, dye: 0.25, m: W('twoblock:3 crop:4 sidepart:3 curtain mop buzz recede:.5'), f: W('long:3 bob:2 layers:3 pony:2 bun:2 longpart:2 waves pixie shag:.7 wolf:.5'),
  },
  business: {
    b: B('Helmut Lang|Yohji Yamamoto|Versace|Undercover|Raf Simons|Fiorucci|Comme des Garçons|Vivienne Westwood|Justine Clenquet'),
    c: W('shirt:6 shirtc:3 lsfit knit:.6 tee:.3 blazer:8 coat:3 vest:.5 slacks:8 slim midi:2 pleat:.3 mdress loafer:7 mary:2 flat:2 boot:.8 glasses:2 bag:3 tote:2 belt scarf:.4 tie:6 brace:.4 ring:.5 ear:.7 neck:.3'),
    p: 0.12, plain: 8, dark: 1.5, out: 0.85, hat: 0, bag: 0.5, belt: 0.3, glass: 0.3, neck: 0.03, jewel: [0.02, 0, 0.03, 0.03, 0.1, 0], tie: 0.8, arms: 0, legs: 0, dress: 0.05, skirt: 0.35,
    age: [['young', 2], ['adult', 5], ['older', 0.8]], sex: 0.38, dye: 0.03, m: W('sidepart:5 crop:4 recede twoblock:.7'), f: W('bun:3 bob:3 pony:2 longpart:2 long'), quiet: 1, brisk: 1.1,
  },
  student: {
    b: B('Dickies|Fiorucci|Vivienne Westwood|Tripp NYC|Kapital|Lamoda|Dr. Martens'),
    c: W('shirt:5 shirtc:4 knit:3 vestk:4 knitc:2 cardi:3 cardic:3 blazer:5 crew slacks:5 pleat:9 loafer:5 mary:3 low:2 skate:.4 backpack:5 tote:2 bag socks:3 sockk:3 tie:6 ear:.4 keys:.2'),
    p: 0.7, plain: 3, out: 0.55, hat: 0, bag: 0.7, belt: 0, glass: 0.12, neck: 0, jewel: [0, 0.03, 0, 0, 0.05, 0], tie: 0.6, arms: 0, legs: 0.7, dress: 0, skirt: 0.9,
    age: [['teen', 1]], sex: 0.5, dye: 0, m: W('crop:3 twoblock:3 sidepart mop'), f: W('long:2 pony:3 bob:3 twin hime:.5'), quiet: 1,
  },
  older: {
    b: B('Kapital|Vintage|Yohji Yamamoto|Dickies|Helmut Lang|Miss Sixty'),
    c: W('shirt:4 shirtc:2 shirtss knit:5 knitc vestk:2 ls:2 crew cardi:5 coat:3 jacket:3 blazer:2 parka slacks:7 jeans:2 midi:4 maxi:3 loafer:5 low:2 flat:2 bucket:3 beret:2 cap:.6 glasses:3 bag:3 tote:3 scarf:2 belt:.4 neck:.6 ring:.6 ear tie'),
    p: 0.35, plain: 5, out: 0.6, hat: 0.25, bag: 0.55, belt: 0.1, glass: 0.4, neck: 0.12, jewel: [0.04, 0, 0.03, 0.05, 0.08, 0], tie: 0.12, arms: 0, legs: 0, dress: 0, skirt: 0.45,
    age: [['older', 1]], sex: 0.5, dye: 0, m: W('recede:4 crop:2 sidepart:2 buzz:.6'), f: W('pixie:3 bob:2 bun:3 waves'), quiet: 1,
  },
  worker: {
    b: B('Dickies|Carhartt|Carhartt WIP|Alpha Industries|Evisu|Kapital|Dr. Martens'),
    c: W('tee:3 ls:3 crew:2 shirt hoodie jacket:4 zip:2 cargo:5 baggy:2 jeans:2 slacks boot:7 high:.5 cap:2 beanie:2 gloves:2 belt:2 tank:.5 keys:2 ear:.3'),
    p: 0.1, plain: 5, out: 0.45, hat: 0.4, bag: 0.05, belt: 0.4, glass: 0.05, neck: 0, jewel: [0, 0.15, 0, 0, 0.02, 0], tie: 0, arms: 0.15, legs: 0, dress: 0, skirt: 0, helmet: 0.45,
    age: [['young', 3], ['adult', 5], ['older', 1.2]], sex: 0.1, dye: 0.08, m: W('crop:4 buzz:3 recede twoblock'), f: W('pony:2 bun:2'), quiet: 1,
  },
  sporty: {
    b: B('A Bathing Ape|Sp5der|Ed Hardy|Juicy Couture|Balenciaga|Osiris|Jaded London|Stüssy|Kapital|Serge DeNimes'),
    c: W('tee:3 tank:3 boxy baby:2 lsfit crew:1.5 hoodie:1.5 track:6 zip:2 zipc:3 puffer:.4 sweat:5 wsweat:4 shorts:4 slim hot low:5 skate:2 sock:4 high cap:4 skull socks:3 sling:2 backpack:2 glasses:.4 neck:.7 chch:.3 ear ring:.3'),
    p: 0.6, out: 0.4, hat: 0.35, bag: 0.25, belt: 0, glass: 0.06, neck: 0, jewel: [0.1, 0, 0.02, 0.03, 0.1, 0], tie: 0, arms: 0, legs: 0.5, dress: 0, skirt: 0.05,
    age: [['teen', 1], ['young', 3], ['adult', 3], ['older', 0.8]], sex: 0.5, dye: 0.1, m: W('crop:4 buzz:3 twoblock'), f: W('pony:5 bun:3 bob'), brisk: 1.12,
  },
};
export const STYLES = Object.keys(S);

// Who is about, by district: style weights (the conventional sub-kinds included)
const DIST = {
  neon: { street: 2, casual: 2.5, business: 1.6, y2k: 1.1, alt: 0.6, oversized: 1.3, dark: 0.6, vintage: 0.6, skate: 0.4, student: 0.5, older: 0.4, sporty: 0.3 },
  entertainment: { street: 1.6, casual: 2, business: 1.4, dark: 1.1, alt: 1, y2k: 0.9, oversized: 1, vintage: 0.5, skate: 0.3, older: 0.2, student: 0.2 },
  towers: { business: 6, casual: 2, oversized: 0.6, street: 0.5, older: 0.3, sporty: 0.3, student: 0.2 },
  office: { business: 6, casual: 2, oversized: 0.5, street: 0.4, older: 0.5, sporty: 0.3, worker: 0.3, student: 0.3 },
  upscale: { casual: 2.2, business: 1.6, oversized: 1.6, vintage: 1, y2k: 0.8, dark: 0.9, older: 0.8, street: 0.6 },
  mixed: { casual: 3, business: 1.2, street: 1, oversized: 1, vintage: 0.6, older: 1, student: 0.7, sporty: 0.6, worker: 0.3 },
  residential: { casual: 3, older: 2.2, student: 1.2, business: 1, sporty: 0.8, street: 0.6, vintage: 0.4 },
  suburb: { casual: 3, older: 2.2, student: 1.2, business: 0.8, sporty: 1, street: 0.4 },
  oldtown: { older: 3, casual: 2.2, vintage: 1, business: 0.6, student: 0.6, street: 0.4 },
  shotengai: { casual: 3, older: 2.5, vintage: 1, student: 0.8, business: 0.6, street: 0.7, y2k: 0.3 },
  alt: { vintage: 3, alt: 2.6, dark: 1.5, skate: 1.5, street: 1.5, oversized: 1, y2k: 1, casual: 1, older: 0.4 },
  harbor: { casual: 3, business: 1.2, street: 1, older: 0.8, sporty: 1, vintage: 0.5, worker: 0.4 },
  seaside: { casual: 3, sporty: 1.5, skate: 1.2, street: 1, older: 1, vintage: 0.5 },
  industrial: { worker: 5, casual: 1, business: 0.6, older: 0.3 },
  port: { worker: 6, casual: 0.8, business: 0.4 },
  park: { casual: 3, older: 1.6, sporty: 1.6, street: 1, skate: 0.6, vintage: 0.6, student: 0.5, oversized: 0.5 },
};
// and by the hour: [from, to, factor]
const HOURS = {
  business: [[6.5, 9.5, 1.6], [12, 13.5, 1.2], [17, 21, 1.5], [22, 5, 0.25]],
  student: [[7, 9, 2.5], [15, 18.5, 2], [20, 6.5, 0.05], [9.5, 14.5, 0.25]],
  older: [[7, 17, 1.4], [19, 6, 0.2]],
  worker: [[7, 18, 1.4], [20, 6, 0.1]],
  sporty: [[5.5, 8.5, 2], [17, 20, 1.3], [22, 5, 0.3]],
  dark: [[19, 4, 1.8]], alt: [[18, 3, 1.5]], y2k: [[16, 23, 1.4]], street: [[15, 2, 1.3]], skate: [[14, 21, 1.4], [22, 9, 0.3]],
};
const inRange = (h, a, b) => (a <= b ? h >= a && h < b : h >= a || h < b);
export function styleWeights(dtype, hour) {
  const base = DIST[dtype] || DIST.mixed, out = [];
  for (const k in base) {
    let w = base[k];
    for (const [a, b, f] of HOURS[k] || []) if (inRange(hour, a, b)) w *= f;
    out.push([k, w]);
  }
  return out;
}

// ---------------------------------------------------------------- the pieces
// what matters of a piece when it is put together with others
const INFO = new Map();
function info(it) {
  let e = INFO.get(it.id);
  if (e) return e;
  const v = hx(it.c[0]), R = (v >> 16) & 255, G = (v >> 8) & 255, B2 = v & 255, mx = Math.max(R, G, B2), mn = Math.min(R, G, B2), f = ' ' + (it.f || '') + ' ';
  let h = 0; if (mx > mn) h = mx === R ? (G - B2) / (mx - mn) : mx === G ? 2 + (B2 - R) / (mx - mn) : 4 + (R - G) / (mx - mn);
  e = { lum: (R * 0.3 + G * 0.59 + B2 * 0.11) / 255, chroma: (mx - mn) / 255, hue: ((h * 60) + 360) % 360, loud: (it.p ? 1 : 0) + (it.g ? 0.5 : 0), denim: f.includes(' denim '), fur: f.includes(' fur ') };
  // blue jeans and washed denim go with everything
  if (e.denim) e.chroma *= 0.35;
  INFO.set(it.id, e);
  return e;
}
const WILD = /spik|skull|barbed|claw|bat|coffin|dagger|fang|bone|web|cone|pyr|razor|nail|snake/;
// how much a piece belongs to a style (0: not at all)
export function fitScore(it, style) {
  const st = S[style] || S.casual, c = st.c[it.sh];
  if (!c) return 0;
  const e = info(it);
  let w = c * (st.b.has(it.b) ? 3 : 1);
  if (it.p) w *= st.p; else if (it.g) w *= 0.6 + 0.4 * st.p;
  if (st.dark) w *= e.lum < 0.22 ? st.dark : e.lum < 0.4 ? 1 : 0.4;
  if (st.plain && WILD.test(it.f || '') && CUTS[it.sh].kind === 'jewel') w /= st.plain * 2;
  if (st.plain) { if (e.chroma > 0.35) w /= st.plain; if (it.g && it.g.length > 1) w /= Math.sqrt(st.plain); }
  return w;
}
// how well a piece goes with what is already on
function harmony(e, on) {
  let w = 1;
  for (const o of on) {
    if (e.loud >= 1 && o.loud >= 1) w *= 0.12; else if (e.loud + o.loud >= 1.5) w *= 0.6;
    if (e.chroma > 0.3 && o.chroma > 0.3) { const d = Math.abs(((e.hue - o.hue + 540) % 360) - 180); w *= d < 30 ? 1.1 : d > 150 ? 0.5 : 0.22; }
  }
  return w;
}
const AGE_SC = { teen: [0.9, 0.975], young: [0.915, 1.0], adult: [0.915, 0.995], older: [0.87, 0.95] };
const SKIRTS = { mini: 1, pleat: 1, midi: 1, maxi: 1 }, BARE = { mini: 1, pleat: 1, hot: 1, shorts: 1, jorts: 1, mdress: 1 }, TALL = { knee: 1, furb: 1, boots: 1 };
// (faces: wear/face.js; the bare ones are for the young, who wear no make-up)
const FACES_F = [0, 0, 1, 2, 3, 4, 5, 6, 16, 16, 17, 18, 18, 19], FACES_M = [8, 9, 10, 11, 12, 13, 14, 21, 22], BARE_F = [3, 5, 19], YOUNG_M = [8, 13], OLD_F = [7, 20], OLD_M = [15, 23, 14];

// ---------------------------------------------------------------- one person
// closet: what there is to wear; r: a random source () => [0, 1); style: a style or null;
// o: { rain, night, sex }
export function makeLook(closet, r, style, o = {}) {
  const st = S[style] || S.casual, age = pick(r, st.age), sex = o.sex ?? (r() < st.sex ? 1 : 0);
  const wear = {}, on = [];
  // choose from what hangs in the closet: slot, a filter on the cut; must: rather anything than nothing
  const take = (slot, ok, must) => {
    const L = [];
    let tot = 0;
    for (const pass of must ? [0, 1] : [0]) {
      for (const h of closet.handles) {
        const it = h.it; if (!it || it.slot !== slot) continue;
        const c = CUTS[it.sh]; if (c.sex !== 2 && c.sex !== sex) continue;
        if (ok && !ok(it.sh, it)) continue;
        // women's cuts of tops and trousers first for women; a picture that is there already
        const e = info(it), w = (pass ? 0.2 : fitScore(it, style)) * harmony(e, on) * (sex && c.sex === 1 ? 1.7 : 1) * (sex === 0 && it.sh === 'tank' ? 0.5 : 1) * (h.ready ? 1 : 0.4) / (1 + 0.5 * h.used);
        if (w > 0) { L.push([h, w]); tot += w; }
      }
      if (L.length) break;
    }
    if (!L.length) return null;
    let x = r() * tot, h = L[L.length - 1][0];
    for (const [q, w] of L) { x -= w; if (x <= 0) { h = q; break; } }
    wear[slot] = h; h.used++; on.push(info(h.it));
    return h;
  };
  const cold = o.cold || 0, wet = o.rain > 0.3 || cold > 0.6, dressy = sex && !o.sport && r() < st.dress * (wet ? 0.4 : 1) * (1 - cold * 0.7), skirt = sex && !o.sport && r() < st.skirt * (wet ? 0.6 : 1) * (1 - cold * 0.5);
  if (dressy) take('top', (c) => !!CUTS[c].dress);
  if (!wear.top) {
    take('top', (c) => !CUTS[c].dress && !(style === 'worker' && c === 'tank'), true);
    take('bottom', (c) => (skirt ? !!SKIRTS[c] || c === 'hot' : !SKIRTS[c] && c !== 'hot' && !(wet && BARE[c])), true);
  }
  const cover = wear.top.it.sh, thin = cover === 'tank' || cover === 'corset' || cover === 'baby' || CUTS[cover].dress;
  // a second layer: not over something as thick as itself
  let pO = st.out * (wet ? 1.5 : 1) * (o.night ? 1.15 : 1) * (thin ? 1.15 : 1);
  if (cover === 'hoodie' || cover === 'hoodc') pO *= 0.3; else if (cover === 'crew' || cover === 'knit' || cover === 'knitc') pO *= 0.45;
  if (cold > 0.3) pO = Math.max(pO, cold * 0.95) * (thin && cold > 0.6 ? 1.1 : 1); else if (o.warm && !wet) pO *= 0.12;
  if (o.sport) pO *= 0.15 + 0.4 * cold;
  if (r() < pO) take('outer', (c) => !(CUTS[cover].thick && CUTS[c].tier < 2));
  const low = wear.bottom ? wear.bottom.it.sh : cover, bare = !!BARE[low];
  take('shoes', (c) => !(TALL[c] && !bare && low !== 'slip' && low !== 'slim' && low !== 'midi') && !(c === 'clog' && wet), true);
  const shoes = wear.shoes ? wear.shoes.it.sh : 'low';
  if (bare && !TALL[shoes] && r() < st.legs) take('legs'); else if (!bare && low === 'capri' && r() < st.legs) take('legs', (c) => c === 'socks');
  if (wear.bottom && r() < st.belt && !CUTS[low].band) take('belt');
  // hair, and a hat only where the hair fits under one
  let hair = pick(r, Object.entries(sex ? st.f : st.m)); { const t = TEXTURE[hair], k = r(); if (t && k < t[0]) hair = t[1 + Math.floor((k / t[0]) * (t.length - 1))]; }
  let helmet = false;
  if (st.helmet && r() < st.helmet) { helmet = true; if (!HAIR[hair].hat) hair = sex ? 'pony' : 'crop'; } else if (r() < st.hat * (HAIR[hair].hat ? 1 : 0)) take('hat');
  if (r() < st.glass) take('glasses');
  // round the neck: a tie or a bolo with a shirt, else a choker, a chain or a scarf; a necklace
  // only where nothing hangs down the chest already
  const J = st.jewel, col = CUTS[cover].col, shirt = col === 'shirt', upO = wear.outer ? CUTS[wear.outer.it.sh].col : '', high = upO === 'stand' || upO === 'hoodfur';
  if (shirt) { if (r() < st.tie * (sex && style === 'business' ? 0.06 : 1)) take('neck', (c) => c === 'tie' || c === 'bolo'); } else if (!high && r() < st.neck * (thin ? 1.2 : 0.8)) take('neck', (c) => c !== 'tie' && c !== 'bolo' && (c !== 'scarf' || !thin));
  const nk = wear.neck ? wear.neck.it.sh : '';
  if (!high && (!nk || nk === 'choker' || nk === 'chch') && r() < J[0] * (nk ? 0.7 : thin ? 1.15 : 1)) take('pend');
  // at the belt: not under a long coat or a dress
  if (wear.bottom && !['coat', 'parka', 'blazer'].includes(wear.outer && wear.outer.it.sh) && r() < J[1]) take('hip');
  if (r() < st.arms && (!wear.outer && (thin || cover === 'tee' || cover === 'boxy'))) take('arms');
  // bracelets only on bare wrists; rings show with any sleeve
  if (!wear.outer && (thin || ['tee', 'boxy', 'shirtss'].includes(cover)) && r() < J[2] * 1.5 && !(wear.arms && wear.arms.it.sh === 'armw')) take('wrist');
  if (r() < J[3] && !(wear.arms && wear.arms.it.sh === 'gloves')) take('ring');
  const umbrella = o.free ? false : o.rain > 0.3 ? r() < 0.8 : o.rain > 0.1 && r() < 0.4;
  if (!o.free && r() < st.bag) take('bag');
  const strap = wear.bag && wear.bag.it.sh !== 'backpack';

  // the person
  const skin = vary(r, pick(r, SKIN), 0.03), dyed = age !== 'older' && r() < st.dye;
  const c1 = vary(r, age === 'older' && r() < 0.8 ? pick(r, HAIR_OLD) : dyed ? pick(r, HAIR_DYE) : pick(r, HAIR_NAT), 0.05);
  const c2 = dyed && r() < 0.35 ? vary(r, pick(r, r() < 0.5 ? HAIR_NAT : HAIR_DYE), 0.05) : c1;
  let face;
  if (sex) face = age === 'older' ? one(r, OLD_F) : age === 'teen' ? one(r, BARE_F) : st.goth && r() < st.goth ? one(r, [1, 4]) : st.quiet ? one(r, [0, 0, 3, 5, 16, 18]) : style === 'y2k' ? one(r, [2, 6, 6, 1, 17]) : one(r, FACES_F);
  else face = age === 'older' ? one(r, OLD_M) : age === 'teen' ? one(r, YOUNG_M) : st.goth && r() < st.goth ? one(r, [12, 10]) : st.quiet ? one(r, [8, 9, 13, 14, 21, 22]) : one(r, FACES_M);

  // earrings where hair and hood leave them to be seen, piercings on faces that have none painted
  if (r() < J[4] * (sex ? 1 : 0.6)) take('ear');
  if (r() < J[5] && !FACES[face].pierce && age !== 'teen') take('face');

  // what they carry and wear besides
  const props = [];
  let carry = 0;
  if (helmet) props.push(['helmet', vary(r, one(r, ['#e6e4dc', '#e6e4dc', '#e2c23a', '#3c62a8']), 0.03), 0x222222]);
  if (umbrella) props.push(['umbrella', vary(r, one(r, ['#d8dde0', '#d8dde0', '#c9d3d8', '#1a1a1c', '#1f2a44', '#3a3a3f', '#5e2230', '#2f4a36', '#d6a8b8']), 0.04), 0x9aa0a4]);
  else if (!o.free && st.board && r() < st.board) { props.push(['board', vary(r, one(r, ['#1c1c1e', '#d8d2c4', '#9c2f2c', '#2c4ea0', '#c4972f', '#6a4a33']), 0.05), 0x1a1a1c]); carry = 1; }
  else if (!o.free && !wear.bag && r() < (style === 'older' ? 0.4 : 0.16)) { const big = r() < 0.7; props.push([big ? 'shopper' : 'handbag', vary(r, one(r, big ? ['#e4e0d6', '#c9a87c', '#1c1c1e', '#d99aae', '#3a5a88'] : ['#1c1c1e', '#6a4a33', '#8c2f34', '#c9b79a']), 0.04), one(r, [0x222224, 0x8a8a8c, 0xc8c2b4])]); carry = 1; }
  if (r() < (style === 'older' ? 0.2 : st.quiet ? 0.12 : 0.07)) props.push(['mask', vary(r, one(r, ['#eceae6', '#eceae6', '#1b1b1d', '#b9bcc0', '#e0c0c8']), 0.02), 0]);
  if (!wear.hat && !helmet && !wear.glasses && !st.quiet && r() < 0.09) props.push(['headphones', vary(r, one(r, ['#1c1c1e', '#e4e2dc', '#8a8c90', '#b0382f']), 0.04), 0x2a2a2c]);
  const hoodie = wear.outer ? wear.outer.it.sh : cover, hood = !helmet && !wear.hat && ['zip', 'zipc', 'hoodie', 'hoodc', 'parka'].includes(hoodie) && HAIR[hair].hat && r() < (wet && !umbrella ? 0.85 : style === 'alt' || style === 'street' || style === 'skate' ? 0.22 : 0.06);

  // build: tall or short, narrow or broad, but nobody bulky
  const [s0, s1] = AGE_SC[age];
  let sc = s0 + (s1 - s0) * (0.35 * r() + 0.65 * (r() + r()) / 2);
  if (sex) sc *= 0.945;
  const heavy = r() < (age === 'older' || age === 'adult' ? 0.14 : 0.05) ? 1 : 0, slim = !heavy && r() < 0.35 ? 1 : 0;
  const Sx = new Float32Array(NB * 3).fill(1), set = (b, x, y, z) => { const i = BI[b] * 3; Sx[i] = x; Sx[i + 1] = y; Sx[i + 2] = z; };
  const legK = 0.975 + r() * 0.06, bw = 1 + heavy * 0.09 - slim * 0.045 + (r() - 0.5) * 0.04, sh = bw + (r() - 0.5) * 0.05, hp = bw + (r() - 0.5) * 0.04, limb = 1 + heavy * 0.07 - slim * 0.05;
  set('root', 1, legK, 1); set('hips', hp, 1, hp * (0.99 + heavy * 0.05)); set('spine', bw, 1, bw * (1 + heavy * 0.09)); set('chest', sh, 1, bw * (1 + heavy * 0.05));
  const hs = 0.975 + r() * 0.05 + (age === 'teen' ? 0.015 : 0);
  set('pend', sh, 1, sh); set('hang', hp, 1, hp);
  set('head', hs, hs, hs); set('hair', hs, hs, hs);
  for (const s of ['L', 'R']) { set('up' + s, limb, 1, limb); set('lo' + s, limb, 1, limb); set('th' + s, limb, legK, limb); set('sh' + s, limb, legK, limb); }
  const g = Array.from({ length: 7 }, () => r());
  if (age === 'older') { g[3] = 0.65 + g[3] * 0.35; g[1] *= 0.5; }
  if (sex) g[4] = 0.35 + g[4] * 0.65; else g[4] *= 0.6;
  const G = gaitOf(g), pace = (age === 'older' ? 0.78 : age === 'teen' ? 1.04 : 1) * (st.brisk || 1) * (0.9 + r() * 0.22);
  const id = (k) => (wear[k] ? wear[k].it.id : '');
  return {
    sex, wear, face, ink: st.ink && age !== 'teen' && r() < st.ink ? 1 + (r() < 0.45) : 0, tone: toneOf(skin), hair, hc1: c1, hc2: c2, hood, props, dv: -1, ds: [], whole: false, lift: 0,
    sc, S: Sx, legK, G, pace, style, pres: sex ? 'f' : 'm', age, umbrella, carry, heavy, longHair: !!sex && ['long', 'longpart', 'layers', 'waves', 'hime', 'longwave', 'curly'].includes(hair) && !hood, bagR: !!strap,
    sig: [id('top'), id('bottom'), id('outer'), id('shoes'), id('hat'), hair, face, quant(c1)],
    hard: ['loafer', 'boot', 'boots', 'plat', 'knee', 'mary'].includes(shoes), voice: (sex ? 200 : 115) * (0.85 + r() * 0.3) * (age === 'older' ? 0.9 : age === 'teen' ? 1.12 : 1),
  };
}
function quant(c) { return (((c >> 16) & 255) >> 5) * 64 + (((c >> 8) & 255) >> 5) * 8 + ((c & 255) >> 5); }
// how alike two looks are (0 .. 8); nothing on (no hat, no jacket) does not count
export function alike(a, b) { let n = 0; for (let i = 0; i < 8; i++) if (a.sig[i] !== '' && a.sig[i] === b.sig[i]) n++; return n; }
void ITEMS;
