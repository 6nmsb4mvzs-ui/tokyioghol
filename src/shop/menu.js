// Which place offers what. Every venue draws its own card from the catalogue (fare.js): what its
// kind of kitchen always has, some more from that kitchen, and a guest or two from another
// corner of the world. Seeded by the venue, so the card is the same on every visit; no two
// ramen shops have quite the same one.
import { FOOD, POUR } from './fare.js';

const words = (s) => s.split(' ');
// ---- the kitchens: [always there, some of these (how many), guests (how many), drinks (how many)]
const BEER = 'namabeer highball lemonsour oolonghigh matchahigh', TEA = 'oolong sencha ramune cola';
const IZAKAYA = 'namabeer kakuhigh lemonsour grapesour umesour oolonghigh matchahigh hoppy sakecold sakehot imo mugi umeshu gingerhigh darkbeer';
const K = {
  ramen: ['shoyu gyoza', 'shio miso tonkotsu tantan tsukemen mazesoba niboshi paitan yuzuramen curryramen veganramen wontonmen hiyashi', 5, 'chahan karaage lurou jjamppong laksa pho karaagedon suigyoza', 2, 'namabeer oolong cola highball', 2],
  soba: ['kakesoba zarusoba tempsoba', 'kamosoba tororosoba kakiagesoba kitsune curryudon katsudon tendon oyakodon', 5, 'dashimaki agedashi onigiri chawan', 2, 'namabeer sakecold sencha mugi', 2],
  udon: ['kitsune tempudon bukkake', 'curryudon nikuudon kamatama mentaiudon yakisoba tendon oyakodon tempsoba', 5, 'onigiri onigiriume karaage chawan biang', 2, 'oolong sencha namabeer', 2],
  bowl: ['gyudon cheesegyudon tamagogyudon', 'butadon karaagedon oyakodon katsudon beefcurry shogayaki breakfast', 4, 'bibimbap lurou locomoco poke gapao sundubu', 2, 'asari oolong namabeer', 2],
  set: ['shogayaki sabateishoku', 'karaageset tonkatsu hambagu ebifry nanban mapoteishoku sashimiset salmonset hokke obanzaiset katsudon oyakodon', 6, 'bibimbap gapao napolitan khaomangai meatballs jerk kimchijjigae greencurry', 2, 'namabeer sencha oolong', 2],
  curry: ['katsucurry beefcurry', 'veggiecurry keema butterchicken soupcurry curryramen currypan hambagu', 4, 'greencurry massaman saag biryani bunny rendang', 3, 'lassi cola namabeer chai', 2],
  india: ['butterchicken saag biryani samosa', 'keema tandoori dosa momo beefcurry veggiecurry', 5, 'massaman bunny shakshuka falafel', 1, 'chai lassi namabeer pilsner', 3],
  sushi: ['nigiri8 tokujo chirashi', 'kaisendon ikuradon toro uni tekka futomaki sashimi unadon ikura hotate', 6, 'california poke ceviche springroll', 1, 'asari chawan sakecold junmai namabeer sencha', 4],
  kaiten: ['sakenigiri maguro ebinigiri tamago', 'aburi hotate ikura uni negitoro toro tekka kappa california salmondon', 7, 'karaage fries kakesoba purin daifuku springroll', 3, 'asari sencha namabeer cola', 2],
  grill: ['yakiniku kalbi', 'samgyeopsal wagyu bibimbap kimchijjigae naengmyeon gyutan sundubu japchae', 5, 'edamame tteokbokki quesadilla steakfrites', 1, 'namabeer makgeolli soju lemonsour highball oolong', 4],
  izakaya: ['edamame karaage negima', 'yakitori tsukune kawa dashimaki agedashi potesara takoyaki akashiyaki okonomiyaki gyoza hokkeplate oden motsunabe sashimi yakisoba', 7, 'bravas wings satay fishchips tteokbokki ceviche bruschetta', 1, IZAKAYA, 6],
  shell: ['grilledshell sashimi kaisendon', 'hokkeplate ikuradon edamame karaage moules asari uni', 5, 'paella ceviche fishchips laksa vongole', 1, IZAKAYA, 5],
  chinese: ['gyoza chahan mapo', 'shumai xiaolong hargow charsiu ebichili kungpao subuta hotsour tantan wontonmen lanzhou scallionpan suigyoza peking nikuman', 8, 'laksa dachi lurou', 1, 'namabeer shaoxing oolong baijiu', 3],
  coffee: ['coffee latte cappuccino icedlatte', 'espresso pourover matchalatte hojicha coldbrew hotchoc milktea lemonade', 5, 'basque cookie matchacookie cinnamon croissant tamagosando avotoast bagel tiramisu quiche croque', 5, '', 0],
  kissa: ['coffee melonsoda napolitan purin', 'milktea ogura shokupan pizzatoast tamagosando hotcake chocoparfait bluesoda beefcurry shortcake coldbrew basque', 8, 'croque sacher applepie clubsand hotdog', 1, 'highball cassis redwine', 1],
  tea: ['matcha mitarashi daifuku', 'hanami mochi matchaparfait matchacake ujikintoki kakigori matchalatte hojicha sencha matchaice taiyaki imagawa', 7, 'mangoice minttea nata baklava', 1, '', 0],
  boba: ['milkboba boba', 'tarotea mangotea strawmatcha lycheetea cheesetea matchalatte lemonade icedlatte vietcoffee', 6, 'eggtart mochidonut scallionpan dachi mangoice', 2, '', 0],
  donut: ['oldfashion glazed strawdonut chocodonut', 'mochidonut matchamochi berliner bostoncream malasada churros hotdog', 6, 'cookie eggtart nata', 1, 'coffee latte icedlatte milktea hotchoc', 3],
  bread: ['croissant melonpan currypan', 'painchoc almondcroissant anpan creampan baguette tamagosando katsusando fruitsando focaccia cinnamon shokupan', 7, 'cardamom pretzel nata banhmi bagel croque quiche', 2, 'coffee latte juice milktea', 3],
  burger: ['cheeseburger doubleburger fries', 'teriyakiburger ebiburger tsukimi avoburger veggieburger fishburger chickenburger hawaiian', 5, 'hotdog corndog wings poutine churros burrito', 2, 'cola shake strawshake ginger icedlatte juice', 4],
  chicken: ['karaage friedchicken fries', 'chickenburger wings karaageset nanban karaagedon karaagebento', 4, 'yangnyeom dachi tandoori jerk macncheese', 2, 'cola ginger namabeer highball lemonsour oolong', 3],
  pizza: ['margherita quattro', 'pepperoni teriyakipizza shirasupizza lahmacun bruschetta caprese carbonara arrabbiata', 6, 'tiramisu gelatopist caesar', 2, 'redwine koshu namabeer spritz cola sangria', 3],
  italian: ['margherita carbonara tiramisu', 'bolognese vongole arrabbiata ravioli lasagne risotto mentaiko caprese bruschetta quattro', 7, 'paella steakfrites gelatochoc', 1, 'redwine koshu spritz bubbly espresso natural', 4],
  slice: ['slicepep slicemarg sliceveg', 'pepperoni margherita wings caesar macncheese', 3, 'cookie hotdog applepie', 1, 'cola lemonade ipa pilsner', 3],
  kebab: ['doner donerplate falafel', 'shawarma lahmacun hummus gyros fries baklava shakshuka', 5, 'currywurst tacopastor samosa', 1, 'ayran turktea cola minttea', 3],
  sweet: ['shortcake basque', 'tiramisu matchacake montblanc millecrepe sacher applepie blackforest strawparfait chocoparfait macarons eggtart purin fruitsando', 8, 'waffle souffle baklava nata', 2, 'coffee assam hotchoc milktea', 3],
  crepe: ['crepestraw crepechoco crepecheese', 'crepeham softcream strawparfait waffle', 3, 'churros popice hotteok taiyaki', 2, 'cola juice boba lemonade', 2],
  ice: ['popice softcream matchaice', 'gelatopist gelatochoc sakuraice strawparfait shake strawshake', 5, 'waffle mangoice churros', 1, 'coffee icedlatte lemonade', 2],
  thai: ['padthai gapao greencurry', 'tomyum khaosoi khaomangai somtam satay massaman boat mangorice springroll', 6, 'laksa nasi rendang', 1, 'pilsner lemonade lycheetea vietcoffee namabeer', 2],
  hotpot: ['shabu sukiyaki', 'motsunabe chanko mala edamame sashimi karaage gyoza', 5, 'fondue sundubu', 1, IZAKAYA, 5],
  konbini: ['onigiri onigirituna hotcase nikuman', 'onigiriume tamagosando karaagebento makunouchi noribento konbinispag cupnoodle konbinioden melonpan currypan katsusando corndog mitarashi purin', 9, 'banhmi samosa kimbap', 1, 'coffee icedlatte', 2],
  // ---- kitchens of one country, by the name over the door
  korean: ['bibimbap tteokbokki kimbap', 'samgyeopsal kimchijjigae sundubu yangnyeom japchae jjajang jjamppong naengmyeon corndog hotteok', 7, 'ramune gyoza', 0, 'makgeolli soju somaek namabeer', 3],
  viet: ['pho banhmi springroll', 'bunbo khaomangai satay mangorice', 3, 'laksa padthai nasi', 2, 'vietcoffee lemonade pilsner', 2],
  mexican: ['tacopastor tacofish burrito', 'quesadilla nachos ceviche churros chili empanadas arepa', 5, 'jerk feijoada', 1, 'horchata margarita paloma pilsner mezcal', 4],
  french: ['steakfrites onionsoup croque', 'quiche moules crepeham baguette macarons', 4, 'fondue schnitzel', 1, 'redwine bubbly kirroyal rose coffee', 4],
  spanish: ['paella tapas bravas', 'churros moules basque ceviche', 3, 'margherita gyros', 1, 'sangria redwine cider pilsner', 3],
  german: ['currywurst schnitzel pretzel', 'bratwurst goulash fondue blackforest pierogi', 4, 'fishchips meatballs', 1, 'pilsner weizen darkbeer mulled', 3],
  hawaii: ['locomoco poke hawaiian', 'malasada pancakes avoburger', 3, 'tacofish ceviche', 1, 'juice maitai pinacolada ipa', 3],
  greek: ['gyros greeksalad hummus', 'falafel baklava shakshuka tagine', 3, 'moules margherita', 1, 'redwine rose turktea', 2],
  american: ['cheeseburger pancakes clubsand', 'cobb macncheese hotdog wings applepie chili friedchicken caesar', 5, 'nachos poutine', 1, 'shake cola coffee ipa', 3],
  world: ['tagine injera jollof', 'falafel jerk feijoada ceviche borscht goulash adobo bunny', 5, 'pho biryani', 1, 'minttea chai namabeer', 2],
};
// a different set of regulars for some looks (interiors/dining.js), so that they serve what one sees
const BY_LOOK = {
  yellowpile: ['jirou tsukemen', K.ramen], misobarn: ['miso tantan', K.ramen], ramenstall: ['shoyu oden', K.ramen], solobooth: ['tonkotsu', K.ramen, 3], soloblue: ['iekei', K.ramen, 3], blackwood: ['tonkotsu tantan', K.ramen], steelramen: ['niboshi tsukemen', K.ramen], neoramen: ['yuzuramen paitan', K.ramen], goldramen: ['yuzuramen shio', K.ramen], greenramen: ['veganramen tantan', K.ramen], townchinese: ['shoyu gyoza chahan', K.chinese],
  standsoba: ['kakesoba kakiagesoba', K.soba, 3], india: ['', K.india], soupcurry: ['soupcurry', K.curry], magicneon: ['soupcurry keema', K.curry], bookcurry: ['beefcurry', K.curry], yellowcurry: ['katsucurry', K.curry],
  goldenhen: ['friedchicken chickenburger', K.chicken], karaage: ['karaage karaagebento', K.chicken], seoulchicken: ['yangnyeom corndog kimbap', K.korean], seouldrum: ['samgyeopsal bibimbap naengmyeon', K.korean], greenburger: ['teriyakiburger veggieburger', K.burger], diner50: ['cheeseburger shake applepie', K.american], shackgreen: ['doubleburger fries', K.burger],
  okinawa: ['yakisoba karaage locomoco', K.izakaya], chictori: ['yakitori tsukune kawa', K.izakaya, 4], yellowtori: ['yakitori tsukune karaage', K.izakaya, 4], charcoal: ['negima tsukune kawa', K.izakaya, 4], robata: ['hokkeplate gyutan sashimi', K.izakaya], smokehall: ['yakitori oden', K.izakaya], famires: ['hambagu napolitan pancakes margherita', K.set], westernkitchen: ['hambagu ebifry napolitan', K.set], tempura: ['tendon tempsoba ebifry', K.set], obanzai: ['obanzaiset salmonset', K.set], canteen: ['shogayaki breakfast', K.set],
  pancakehouse: ['souffle pancakes', K.kissa], coppermug: ['ogura coffee', K.kissa], chocolatier: ['sacher hotchoc macarons', K.sweet], haute: ['macarons montblanc', K.sweet], pistachio: ['macarons painchoc', K.sweet], fruitparlor: ['fruitsando strawparfait', K.sweet], kakigori: ['kakigori ujikintoki mangoice', K.tea], gelato: ['gelatopist gelatochoc', K.ice], nordicbake: ['cardamom cinnamon smorrebrod', K.bread], boulangerie: ['croissant baguette painchoc', K.bread], kebabstand: ['doner shawarma', K.kebab, 3], slicejoint: ['slicepep slicemarg', K.slice], bobared: ['milkboba oolong', K.boba],
  modernmatcha: ['matchalatte matchacake', K.tea],
};
const BY_NAME = [
  [/korea|seoul|busan|kimchi|bibimbap|samgyeop/i, 'korean'], [/viet|hanoi|saigon|ph[oở]\b|banh/i, 'viet'], [/thai|bangkok|siam|chiang/i, 'thai'], [/taco|mexic|burrito|los cabos|cantina|guerrero|tortilla/i, 'mexican'], [/bistro|brasserie|paris|chez |petit|lyon/i, 'french'], [/spain|spanish|tapas|paella|barcelona|madrid/i, 'spanish'],
  [/german|bavaria|munich|berlin|bier/i, 'german'], [/hawai|aloha|honolulu|aolani|laki laki/i, 'hawaii'], [/greek|athens|gyro/i, 'greek'], [/diner$|truck stop|american|cowboy/i, 'american'], [/india|andhra|bombay|delhi|ganesh|nair|ghee|masala|negombo|cardamom/i, 'india'], [/ch[uū]ka soba/i, 'ramen'], [/china|chinese|dragon|dim sum|gyoza/i, 'chinese'],
  [/tempura/i, 0, 'tendon tempsoba ebifry'], [/eel|una/i, 0, 'unadon'], [/tonkatsu|cutlet|katsu/i, 0, 'tonkatsu hirekatsu katsudon katsusando'], [/monja/i, 0, 'monja okonomiyaki yakisoba'], [/omelette/i, 0, 'oyakodon dashimaki'], [/rice ball|onigiri/i, 0, 'onigiri onigiriume onigirituna asari'], [/croquette/i, 0, 'ebifry potesara'], [/hamburg/i, 0, 'hambagu locomoco'], [/tantan/i, 0, 'tantan veganramen'], [/tsukemen/i, 0, 'tsukemen'], [/sardine|nibo/i, 0, 'niboshi'],
  [/dango/i, 0, 'mitarashi hanami'], [/shaved ice|himitsu/i, 0, 'kakigori ujikintoki mangoice'], [/taiyaki/i, 0, 'taiyaki taiyakicream'], [/croissant/i, 0, 'almondcroissant'], [/subhouse/i, 0, 'baguette'], [/rice burger/i, 0, 'teriyakiburger ebiburger karaagedon'], [/chai/i, 0, 'chai samosa'],
];

// ---- behind the bar
const B = {
  std: ['highball namabeer ginton', 'lemonsour whiskysour mojito mule negroni oldfash margarita cassis kahluamilk redwine cosmo daiquiri paloma sunrise whiterussian', 7], sake: ['sakecold sakehot junmai', 'nigori umeshu yuzushu imo mugi awamori lemonsour namabeer highball', 6],
  whisky: ['highball whisky oldfash', 'islay bourbon flight whiskysour sazerac negroni irishcoffee toddy martini', 7], tiki: ['maitai zombie tikipunch', 'pinacolada hurricane daiquiri mojito bluelagoon sling caipirinha namabeer', 6], beer: ['ipa stout pilsner', 'haze weizen sour cider darkbeer namabeer highball somaek', 6],
  wine: ['redwine koshu natural', 'rose bubbly sangria kirroyal bellini spritz mulled', 5], punk: ['namabeer tequila bourbon', 'jelly herbal highball vodkaenergy longisland whiskysour stout mule', 6], neon: ['longisland bluelagoon melonsour', 'jelly tequila vodkaenergy cosmo sunrise highball cassis espressomart bubbly', 7],
  craft: ['martini negroni yuzufizz', 'sakuratini matchatini bamboo oldfash espressomart whiskysour absinthe pisco sazerac bubbly', 7], pub: ['stout pilsner ginton', 'cider ipa namabeer whisky irishcoffee toddy bloody highball', 6], yokocho: ['hoppy lemonsour highball', 'namabeer kakuhigh oolonghigh matchahigh sakehot umesour grapesour imo mugi', 6], snack: ['highball mugi umeshu', 'namabeer oolonghigh kahluamilk cassis whisky lemonsour melonsour bubbly', 5],
  wild: ['tequila mezcal margarita', 'paloma caipirinha pisco mojito sangria soju makgeolli baijiu', 5], club: ['longisland vodkaenergy ginton', 'tequila jelly mule cosmo highball namabeer bubbly espressomart herbal bluelagoon mojito', 7],
};
const BAR = {
  whisky: 'whisky', library: 'whisky', hifi: 'whisky', jazzcellar: 'whisky', jazzkissa: 'whisky', supper: 'craft', deco: 'craft', slab: 'craft', apothecary: 'craft', marble: 'craft', emerald: 'craft', skylounge: 'craft', midcentury: 'craft', zen: 'sake', sakestand: 'sake', kakuuchi: 'sake', taproom: 'beer', beerhall: 'beer', pub: 'pub', wine: 'wine', bodega: 'wine', butterfly: 'craft', greenhouse: 'craft', yokocho: 'yokocho', showa: 'yokocho', railcar: 'pub', snack: 'snack', retro: 'snack', dive: 'punk', punk: 'punk', rock: 'punk', metal: 'punk', ska: 'punk', neonlounge: 'neon', aqua: 'neon', soundlab: 'neon', darts: 'neon', tiki: 'tiki', neworleans: 'tiki',
  bunker: 'club', warehouse: 'club', bigroom: 'club', disco: 'neon', street: 'club', jungle: 'tiki', velvet: 'craft', hostclub: 'neon', hostessclub: 'neon', vip: 'craft',
};
const BARNAME = [[/sake|cups|liquor|shōchū|shochu/i, 'sake'], [/beer|tap|hop|kirin|brew/i, 'beer'], [/wine|vin|bodega/i, 'wine'], [/tiki|aolani|laki|cowabunga|peter pan|hawai/i, 'tiki'], [/^hub$|anchor|harbour|white horse|fox/i, 'pub'], [/whisk|scotch|nikka|malt|blender/i, 'whisky'], [/snack/i, 'snack'], [/moskow|fiesta|sol|cabos|mex/i, 'wild'], [/standing|counter/i, 'yokocho']];

export const BYFOOD = new Map();
for (const [src, bar] of [[FOOD, 0], [POUR, 1]]) for (const id in src) { const [n, jp, from, eu, k, o, txt, alc] = src[id]; BYFOOD.set(id, { id, n, jp, from, eu, k, o, txt, alc: alc || 0, bar, food: true, ...way(k, o, id) }); }

// how one takes it: what is drunk, what is eaten with chopsticks, fork, spoon or the hand, and what it is packed in to go
function way(k, o, id) {
  const drink = /^(tall|mugbeer|pint|coupe|martini|rocks|shot|copper|flute|goblet|wineglass|tokkuri|masu|tikimug|hurricane|hotmug|teacup|coffee|latte|icedcup|creamsoda|matcha)$/.test(k) || id === 'makgeolli';
  if (drink) return { drink: true, by: 'cup', pack: 'cup' };
  if (/^(wrap|sub|sando|onigiri|croissant|taiyaki|bun|donut|icecream|crepe|slice|cone|mochi|macaron|churros|loaf)$/.test(k) || (k === 'burger') || (k === 'dango') || (k === 'sticks')) return { drink: false, by: 'hand', pack: /^(mochi|macaron|churros)$/.test(k) ? 'box' : 'hand' };
  const west = /^(pasta|pizza|cake|curry|toast|pancakes|parfait|pudding|shaved|waffle|pieslice|salad|platter|paella|fondue|tagine|injera|chicken)$/.test(k) || (o && o.fork), spoon = /^(curry|parfait|pudding|shaved|soupbowl)$/.test(k);
  if (k === 'pizza' || k === 'chicken' || k === 'tacos' || k === 'injera') return { drink: false, by: 'hand', pack: 'box' };
  return { drink: false, by: spoon ? 'spoon' : west ? 'fork' : 'sticks', pack: /^(noodle|don|soupbowl|jiro|nabe|shaved)$/.test(k) ? 'tub' : 'box' };
}

const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const some = (r, l, n) => { const L = [...l], o = []; while (o.length < n && L.length) o.push(L.splice(Math.floor(r() * L.length), 1)[0]); return o; };

export const EATS = new Set(['cafe', 'restaurant', 'food', 'bar', 'club', 'lounge', 'konbini']);
export const isBar = (v) => v.kind === 'bar' || v.kind === 'club' || v.kind === 'lounge';
// the card of a venue; e: what its room says about the kitchen (fare, look)
//   → { list: [piece...], tabs: [[id, word]...] }
export function menuOf(v, e = {}) {
  if (v._card) return v._card;
  const r = rngOf(((v.seed || 0) ^ 0x2f6b) >>> 0), name = v.name || '', ids = [], add = (l) => { for (const id of l) { const it = BYFOOD.get(id); if (it && !ids.includes(id)) ids.push(id); } };
  if (isBar(v)) {
    let k = BAR[e.key] || (v.kind === 'club' ? 'club' : 'std'); if (v.kind === 'bar') for (const [re, q] of BARNAME) if (re.test(name)) { k = q; break; }
    const [must, pool, n] = B[k]; add(words(must)); add(some(r, words(pool), n + Math.floor(r() * 2)));
    // a guest from another bar
    const other = Object.keys(B).filter((q) => q !== k && q !== 'club'); add(some(r, words(B[other[Math.floor(r() * other.length)]][0]), 1 + Math.floor(r() * 2)));
  } else {
    const mart = v.kind === 'konbini'; let k = mart ? K.konbini : K[e.fare] || (v.kind === 'cafe' ? K.coffee : K.set), must = '', n = null; const L = !mart && BY_LOOK[e.key]; if (L) { must = L[0]; k = L[1]; n = L[2]; }
    for (const [re, q, m] of BY_NAME) if (!mart && re.test(name)) { if (q) { k = K[q]; must = ''; n = null; } if (m) must = m + ' ' + must; break; }
    add(words(must)); add(some(r, words(k[0]), must ? 3 : 9)); add(some(r, words(k[1]), (n ?? k[2]) + Math.floor(r() * 2))); if (k[4]) add(some(r, words(k[3]), k[4] - (r() < 0.35 && k[4] > 1 ? 1 : 0))); add(some(r, words(k[5]), k[6]));
  }
  const all = ids.map((id) => BYFOOD.get(id)), f = all.filter((it) => !it.drink), dr = all.filter((it) => it.drink), list = [...f, ...dr], tabs = f.length && dr.length ? [['all', 'All'], ['food', 'Food'], ['drink', 'Drinks']] : [['all', 'All']];
  // prices: a posh place asks more, a chain or a stall less
  const up = /ginza|marunouchi|roppongi|aoyama|azabu/i.test(v.district || '') ? 1.15 : 1; void up;
  return (v._card = { list, tabs });
}
