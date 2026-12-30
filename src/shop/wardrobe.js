// What the player owns: money, the clothes in the wardrobe at home, up to three new ones in the
// backpack, and what is worn. Kept between sessions under its own key ('tokyo.wear').
//
// Money is counted in euros; the prices are those of the
// real pieces (wear/catalog.js, docs/CLOTHES.md).
import { BYID, OWN, GIFTS, OUTFIT0, CUTS } from '../wear/index.js';
import { BYFOOD } from './menu.js';
import { paidAtStart } from './resell.js';
import { readHair, HAIR0 } from './styles.js';
import { readInk } from './inks.js';

export const BAG_MAX = 3, START_MONEY = 1000;
const KEY = 'tokyo.wear', MINE = new Map([...OWN, ...GIFTS].map((o) => [o.id, { ...o, slot: CUTS[o.sh].slot, rail: CUTS[o.sh].rail }]));
export const pieceOf = (id) => BYID.get(id) || MINE.get(id) || null;
// something to eat or drink in the backpack: 'f:ramen', begun 'f:ramen@0.4' → { it, left }
export function foodOf(id) { if (typeof id !== 'string' || !id.startsWith('f:')) return null; const [k, l] = id.slice(2).split('@'), it = BYFOOD.get(k); return it ? { it, left: l ? Math.max(0.05, Math.min(1, +l || 1)) : 1 } : null; }
const cents = (n) => Math.round(n * 100) / 100;
export const price = (n) => cents(n).toLocaleString('en-US', cents(n) % 1 ? { minimumFractionDigits: 2 } : {});
export const money = (n) => price(n) + ' €';
const isDress = (it) => !!it && it.rail === 'dress', NEED = new Set(['top', 'bottom', 'shoes']);

export class Wardrobe {
  constructor() {
    this.money = START_MONEY; this.owned = ['own-band', 'own-cords']; this.bag = []; this.worn = { ...OUTFIT0 };
    this.paid = {}; this.sale = []; this.sold = {}; this.hist = []; this.gone = []; this.got = {};   // (what was paid, what is for sale, what went when, what was taken from which second-hand shop)
    this.hair = readHair(HAIR0); this.ink = []; this.oldInk = true;   // (hair salon, tattoo studio; oldInk: the tattoos Kai came with)
    this.onChange = null;
    this.load();
  }
  load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* ignore */ }
    if (!s || typeof s !== 'object') return;
    const ok = (l) => (Array.isArray(l) ? l.filter((id) => pieceOf(id)) : []);
    if (isFinite(s.money)) this.money = Math.max(0, cents(+s.money));
    const w = {}; for (const k in s.worn || {}) { const it = pieceOf(s.worn[k]); if (it && (it.slot === k || !(it.slot in s.worn))) w[it.slot] = it.id; }  // (chains and necklaces once sat at the belt and the collar)
    this.worn = w; this.bag = (Array.isArray(s.bag) ? s.bag : []).filter((id) => pieceOf(id) || foodOf(id)).slice(0, BAG_MAX); this.owned = ok(s.owned);
    const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), arr = (l) => (Array.isArray(l) ? l.filter((e) => e && pieceOf(e.id)) : []); this.paid = obj(s.paid); this.sold = obj(s.sold); this.got = obj(s.got); this.gone = Array.isArray(s.gone) ? s.gone : []; this.hist = arr(s.hist); this.sale = arr(s.sale).filter((e) => isFinite(e.ask) && isFinite(e.t) && Array.isArray(e.bids));
    // the pieces of the start are only lost when they are sold, and nothing is there twice
    const have = new Set([...Object.values(w), ...this.bag.filter((id) => !foodOf(id))]);
    this.owned = this.owned.filter((id) => !have.has(id) && have.add(id));
    for (const { id } of OWN) if (!have.has(id) && !this.gone.includes(id)) this.owned.push(id);
    this.complete(); this.hair = readHair(s.hair); this.ink = readInk(s.ink); this.oldInk = s.oldInk !== false;
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, money: this.money, owned: this.owned, bag: this.bag, worn: this.worn, paid: this.paid, sale: this.sale, sold: this.sold, hist: this.hist, gone: this.gone, got: this.got, hair: this.hair, ink: this.ink, oldInk: this.oldInk })); } catch (e) { /* ignore */ } if (this.onChange) this.onChange(); }
  // { slot: piece } for player.wear()
  outfit() { const o = {}; for (const k in this.worn) o[k] = pieceOf(this.worn[k]); return o; }
  // something to wear below and above, and on the feet
  complete() {
    const W = this.worn, take = (slot) => { const i = this.owned.findIndex((id) => { const it = pieceOf(id); return it.slot === slot && !isDress(it); }); if (i >= 0) W[slot] = this.owned.splice(i, 1)[0]; };
    if (!W.top) take('top'); if (!W.bottom && !isDress(pieceOf(W.top))) take('bottom'); if (!W.shoes) take('shoes');
    if (isDress(pieceOf(W.top)) && W.bottom) { this.owned.push(W.bottom); delete W.bottom; }
  }
  has(id) { return this.owned.includes(id) || this.bag.includes(id) || Object.values(this.worn).includes(id); }
  spend(n) { this.money = Math.max(0, cents(this.money - n)); this.save(); }
  earn(n) { this.money = cents(this.money + n); this.save(); }
  // what it cost, and off with it for good
  paidFor(id) { return this.paid[id] ?? paidAtStart(pieceOf(id)); }
  remove(id) { for (const L of [this.owned, this.bag]) { const i = L.indexOf(id); if (i >= 0) { L.splice(i, 1); if (id.startsWith('own-')) this.gone.push(id); return true; } } return false; }
  // (a second-hand piece is there once)
  took(v, id, now) { const g = this.got[v.id]; return !!g && g[0] === now && g.includes(id, 1); }
  // why a piece cannot be bought now, or null
  refuse(it, eu = it.eu) {
    if (this.has(it.id)) return 'You already own this one.';
    if (this.bag.length >= BAG_MAX) return `Your backpack is full (${BAG_MAX} of ${BAG_MAX}). Hang something up at home or eat something first.`;
    if (this.money < eu) return `Not enough money: ${money(eu - this.money)} short.`;
    return null;
  }
  buy(it, eu = it.eu, from = null) {
    if (this.refuse(it, eu)) return false; this.money = cents(this.money - eu); this.bag.push(it.id); this.paid[it.id] = eu; this.gone = this.gone.filter((id) => id !== it.id);
    if (from) { const [v, now] = from, g = this.got[v]; if (g && g[0] === now) g.push(it.id); else this.got[v] = [now, it.id]; } this.save(); return true;
  }
  // from the backpack into the wardrobe
  hang(id) { const i = this.bag.indexOf(id); if (i < 0) return false; this.owned.push(this.bag.splice(i, 1)[0]); this.save(); return true; }
  // put a piece from the wardrobe on: it changes places with what is worn there
  equip(id) {
    const i = this.owned.indexOf(id), it = pieceOf(id); if (i < 0 || !it) return false;
    this.owned.splice(i, 1); this.sale = this.sale.filter((e) => e.id !== id);
    const W = this.worn, off = (slot) => { if (W[slot]) { this.owned.push(W[slot]); delete W[slot]; } };
    off(it.slot); if (isDress(it)) off('bottom');
    if (it.slot === 'bottom' && isDress(pieceOf(W.top))) off('top');
    W[it.slot] = id; this.complete(); this.save(); return true;
  }
  // take something off (not what one cannot go out without)
  canDrop(id) { const it = pieceOf(id); return !!it && this.worn[it.slot] === id && !NEED.has(it.slot); }
  drop(id) { if (!this.canDrop(id)) return false; const it = pieceOf(id); this.owned.push(id); delete this.worn[it.slot]; this.save(); return true; }
}

// ---------------------------------------------------------------- words for the menu
const TYPE = {
  baby: 'Baby tee', boxy: 'Boxy tee', corset: 'Corset top', tank: 'Tank top', tee: 'T-shirt', cardi: 'Cardigan', cardic: 'Cropped cardigan', knit: 'Sweater', knitc: 'Cropped sweater', ls: 'Long-sleeve top', lsfit: 'Fitted long-sleeve', shirt: 'Shirt', shirtc: 'Cropped shirt', shirtss: 'Short-sleeve shirt', vestk: 'Knit vest',
  crew: 'Sweatshirt', hoodc: 'Cropped hoodie', hoodie: 'Hoodie', track: 'Track jacket', vesthood: 'Hooded vest', zip: 'Zip hoodie', zipc: 'Cropped zip hoodie', blazer: 'Tailored jacket', bomber: 'Bomber jacket', coat: 'Coat', jacket: 'Jacket', leather: 'Leather jacket', parka: 'Parka', puffer: 'Puffer', pvest: 'Puffer vest', varsity: 'Varsity jacket', vest: 'Vest',
  baggy: 'Baggy trousers', capri: 'Capri trousers', cargo: 'Cargo trousers', flare: 'Flares', huge: 'Extra-wide jeans', jeans: 'Straight jeans', slacks: 'Slacks', slim: 'Slim jeans', sweat: 'Sweatpants', wsweat: 'Wide sweatpants', hot: 'Hot pants', jorts: 'Jorts', maxi: 'Maxi skirt', midi: 'Midi skirt', mini: 'Mini skirt', pleat: 'Pleated skirt', shorts: 'Shorts', maxid: 'Long dress', mdress: 'Short dress', slip: 'Slip dress',
  boot: 'Boots', boots: 'Low boots', clog: 'Clogs', flat: 'Flats', furb: 'Fluffy boots', high: 'High-tops', knee: 'Knee-high boots', loafer: 'Loafers', low: 'Sneakers', mary: 'Mary Janes', plat: 'Platform boots', plats: 'Platform shoes', skate: 'Skate shoes', sock: 'Sock boots',
  neck: 'Necklace', chch: 'Chain choker', bolo: 'Bolo tie', tie: 'Tie', banda: 'Neck bandana', webcol: 'Collar', bandana: 'Bandana', keys: 'Key chain', chbelt: 'Chain belt', cuff: 'Bracelet', brace: 'Chain bracelet', bangle: 'Bangle', ring: 'Ring', ear: 'Earrings', pierce: 'Piercing', fless: 'Fingerless gloves',
  armw: 'Arm warmers', bag: 'Bag', beanie: 'Beanie', belt: 'Belt', beret: 'Beret', bucket: 'Bucket hat', cap: 'Cap', chain: 'Wallet chain', choker: 'Choker', glasses: 'Glasses', gloves: 'Gloves', legw: 'Leg warmers', scarf: 'Scarf', skull: 'Skull cap', sling: 'Sling bag', sockk: 'Over-knee socks', socks: 'Socks', tote: 'Tote bag',
};
const PAT = { check: 'checked', stripe: 'striped', mesh: 'mesh', floral: 'floral', dots: 'dotted', photo: 'photo print', paisley: 'paisley', plaid: 'plaid', camo: 'camo', patch: 'patchwork', zebra: 'zebra', leo: 'leopard', hound: 'houndstooth', ombre: 'ombré', argyle: 'argyle', tiedye: 'tie-dye', feather: 'feathers', lace: 'lace', snake: 'snake', block: 'colour block', crochet: 'crochet', acid: 'acid wash', fair: 'Fair Isle', gingham: 'gingham', baroque: 'baroque print', sequin: 'sequins', allover: 'allover print', shapes: 'printed' };
const MAT = { denim: 'denim', leather: 'leather', velour: 'velour', satin: 'satin', nylon: 'nylon', mohair: 'mohair', fur: 'fur trim', stud: 'studs', stud2: 'studs', straps: 'straps', strap: 'straps', rip: 'distressed', wash: 'washed', lace: 'lace', mesh: 'mesh', fleece: 'fleece', canvas: 'canvas', wool: 'wool', linen: 'linen', cord: 'corduroy', paint: 'painted', plat: 'platform sole', quilt: 'quilted' };
const COL = [['black', 24, 24, 26], ['charcoal', 62, 62, 66], ['grey', 140, 140, 144], ['white', 244, 244, 242], ['cream', 232, 220, 194], ['beige', 200, 178, 146], ['brown', 98, 66, 44], ['red', 190, 32, 40], ['burgundy', 104, 26, 40], ['pink', 240, 160, 190], ['hot pink', 232, 60, 140], ['orange', 230, 120, 40], ['yellow', 242, 208, 60], ['olive', 100, 100, 62], ['green', 48, 122, 66], ['mint', 170, 222, 200], ['teal', 36, 120, 124], ['light blue', 160, 196, 228], ['blue', 52, 92, 168], ['denim blue', 84, 110, 144], ['navy', 28, 36, 72], ['purple', 112, 62, 152], ['lilac', 196, 172, 222]];
export function colourOf(hex) { const h = String(hex).replace('#', ''), r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); let n = '', bd = 1e9; for (const [k, R, G, B] of COL) { const d = (r - R) ** 2 * 0.9 + (g - G) ** 2 * 1.3 + (b - B) ** 2; if (d < bd) { bd = d; n = k; } } return n; }
export const typeOf = (it) => TYPE[it.sh] || '';
// the product's name without doubled words, a trailing code or the label in front
export function nameOf(it) {
  let n = it.n.replace(/\s*#\S+$/, '').replace(/\b(\S+(?: \S+){0,2}) \1$/i, '$1'); const b = it.b + ' ';
  if (it.b && n.toLowerCase().startsWith(b.toLowerCase()) && !/^x /i.test(n.slice(b.length))) n = n.slice(b.length);
  return n.trim();
}
// chains and jewellery: the metal, the kind of links or studs, what hangs on it
const LINK = { curb: 'curb links', cable: 'cable links', square: 'square links', figaro: 'figaro links', ball: 'ball chain', beads: 'beads', rope: 'rope chain', box: 'box links', bike: 'bike chain', barbed: 'barbed wire', spikel: 'spike links', fang: 'fangs', bone: 'bones', nug: 'nuggets', braid: 'braided', pyr: 'pyramid studs', pyr2: 'pyramid studs', pyr3: 'pyramid studs', cone: 'cone studs', spike: 'spikes', spike3: 'spikes', round: 'round studs', round3: 'round studs', star: 'star studs', razor: 'razor blades', grommet: 'eyelets', bullet: 'bullets', velvet: 'velvet', lace: 'lace', leather: 'leather', signet: 'signet', claw: 'claws', nail: 'nails', coffin: 'coffin', stone: 'stone', stones: 'stones', snake: 'snake', spider: 'spider', spine: 'spine', hoop: 'hoops', stud: 'studs', cuff: 'ear cuff', septum: 'septum ring', lip: 'lip ring', cuffs: 'handcuffs', crosses: 'crosses', charms: 'charms' };
const METAL = new Set(['neck', 'chch', 'chain', 'keys', 'chbelt', 'brace', 'bangle', 'ring', 'ear', 'pierce']);
const metalWord = (f) => (f.includes('gold') ? 'gold-toned' : f.includes('gun') ? 'gunmetal' : f.includes('blk') ? 'black' : 'silver-toned');
// a short line on it: colour, pattern, what it is made with
export function aboutOf(it) {
  if (it.rail === 'jewel') {
    const f = (it.f || '').split(' '), l = METAL.has(it.sh) ? [metalWord(f)] : [colourOf(it.c[0])], add = (w) => { if (w && !l.includes(w) && l.length < 4) l.push(w); };
    for (const w of f) add(LINK[w]); for (const [m] of it.g || []) add(m === 'ballp' ? 'eight ball' : m); return l.join(' · ');
  }
  const p = Array.isArray(it.p) ? it.p[0] : it.p, l = [colourOf(it.c[0])]; if (p && PAT[p]) l.push(PAT[p]); else if (it.g && it.g.length) l.push('printed');
  for (const w of (it.f || '').split(' ')) if (MAT[w] && !l.includes(MAT[w]) && l.length < 4) l.push(MAT[w]);
  return l.join(' · ');
}
