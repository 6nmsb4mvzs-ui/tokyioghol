// Who is where: gives the finished plan of street-level places its real shops and chains
// (brands.js) and every other place a name (names.js).
//
// A flagship only opens where people come to shop: each place has a prime value, from how much
// of a shopping district it stands in, how close it is to that district's middle and to a
// station. Brands take their branches in turn, best place first, with a distance to keep
// between branches of the same name and a preference for areas they are not in yet. A shop front
// may change its trade for a brand, if the room and the kind of front suit.
import { BRANDS, AREA } from './brands.js';
import { THEME } from './themes.js';
import { indieName, DEPTS } from './names.js';
import { KINDS, doorKey, limits, setTheme, frontStyle } from './plan.js';
import { PINS } from './pins.js';
import { RNG, hashInt } from '../../core/rng.js';

// the names given out at street level (rooms upstairs keep clear of them)
let TAKEN = new Set();
// least prime value for a brand of each tier
const NEED = [0, 0.055, 0.2, 0.5];
// kinds of place that are what the building is, or public: never a brand's
const FIXED = new Set(['home', 'core', 'hall', 'konbini', 'walkup', 'atrium', 'lobby', 'apartment', 'workshop', 'vending']);
const KEEP = new Set(['koban', 'post', 'embassy', 'lovehotel', 'hostclub', 'hostessclub', 'vip', 'supermarket']);
// invented on purpose now and then, though there is a list of real ones (nobody real sells
// anything under the counter)
const UNDER = new Set(['bar', 'club', 'vintage']);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// area code and prime value of a point
export function areaAt(city, x, z) {
  const d = city.districtAt(x, z), A = AREA[d.name];
  if (!A) return { code: '', prime: 0.05, d };
  const far = Math.hypot(x - d.x, z - d.z);
  let p = A[1] * clamp(1.2 - far / 520, 0.35, 1);
  for (const s of city.stations || []) { const q = Math.hypot(x - s.x, z - s.z); if (q < 260) { p = Math.min(1, p + 0.16 * (1 - q / 260)); break; } }
  return { code: A[0], prime: p, d };
}

// a theme as a brand fits it out
const CACHE = new Map();
export function branded(q) {
  let t = CACHE.get(q);
  if (!t) {
    const th = THEME[q.th];
    t = { ...th, names: [q.n], look: { ...(th.look || {}), ...(q.look || {}) }, say: q.say || th.say, fx: q.fx ? { ...(th.fx || {}), ...q.fx } : th.fx, brand: q };
    CACHE.set(q, t);
  }
  return t;
}

// make venue v a branch of brand q (its room stays; front and contents become the brand's)
function open(v, q) {
  const th = branded(q), k = th.k;
  if (v.kind !== k) {
    v.kind = k; v.K = KINDS[k];
    v.variant = 0; v.variantSet = false;
    if (v.front) v.front.style = th.front || frontStyle(k, v.g, new RNG(v.seed ^ 0x51));
  }
  setTheme(v, th, new RNG(v.seed ^ 0x33));
  v.name = q.n; v.real = true; v.br = q;
}
const suits = (th, q, W, D) => { const [w0, d0] = limits(th), m = q.min || [0, 0]; return W >= Math.max(w0, m[0]) - 0.05 && D >= Math.max(d0, m[1]) - 0.35; };

export function givePlaces(city) {
  TAKEN = new Set(BRANDS.map((q) => q.n));
  const P = [];
  for (const b of city.buildings) {
    if (!b.venues || !(b.venues.length || b.corr)) continue;
    const s = b.shells[0], a = areaAt(city, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2);
    b.area = a;
    for (const v of b.venues) {
      if (!v.theme || FIXED.has(v.kind) || KEEP.has(v.theme.id)) continue;
      const r = v.room;
      P.push({ v, id: v.theme.id, slot: v.slot || 'door', code: a.code, prime: a.prime, x: v.approach.x, z: v.approach.z, W: r.x1 - r.x0, D: r.z1 - r.z0, h: (hashInt(v.seed & 0xffffff, 0x91) >>> 0) % 1000 / 1000 });
    }
  }
  // ---- the places the story goes to: always the same
  for (const c of P) {
    const p = PINS[doorKey(c.v)], q = p && p[0] && BRANDS.find((q) => q.n === p[2]);
    if (!p) continue;
    if (q) open(c.v, q); else if (!p[0]) { c.v.name = p[2]; c.v.real = !!p[1]; TAKEN.add(p[2]); if (p[2] === UNDERTOW) { c.v.concept = 'bigroom'; TAKEN.add('The Room'); } }
    c.pin = true;
  }
  // ---- the brands
  const order = [...BRANDS].sort((p, q) => q.tier - p.tier || p.id - q.id);
  // (at most this share of an area's places: the rest stay in local hands)
  const tot = {}, got = {};
  for (const c of P) tot[c.code] = (tot[c.code] || 0) + 1;
  for (const q of order) {
    const th = THEME[q.th], any = q.areas[0] === '*';
    const rank = Object.fromEntries(q.areas.map((c, i) => [c, 1 - i * (0.5 / Math.max(4, q.areas.length))]));
    const C = [];
    for (const c of P) {
      if (c.v.br || c.pin || c.prime < NEED[q.tier] || !(th.s[c.slot] > 0) || (!any && !(c.code in rank))) continue;
      if (q.tier === 3 && (!c.v.front || !(c.slot === 'shop' || c.slot === 'food' || th.k === 'lobby'))) continue;
      if (!suits(th, q, c.W, c.D)) continue;
      if ((got[c.code] || 0) > (tot[c.code] || 0) * (c.prime > 0.4 ? 0.62 : 0.34)) continue;
      const size = clamp((c.W * c.D) / 90, 0, 1);
      C.push([c, (any ? 0.7 : rank[c.code]) + c.prime * (any ? 0.25 : 0.5) + size * (q.tier === 3 ? 0.45 : 0.12) + (c.id === q.th ? 0.22 : 0) + (hashInt(c.v.seed & 0xffffff, q.id + 7) >>> 0) % 1000 / 1000 * (any ? 0.75 : 0.3)]);
    }
    const mine = P.filter((c) => c.pin && c.v.br === q), per = {};
    for (const c of mine) { per[c.code] = (per[c.code] || 0) + 1; got[c.code] = (got[c.code] || 0) + 1; }
    for (let n = mine.length; n < q.max && C.length; n++) {
      let best = null, bs = -1e9;
      for (const e of C) {
        const c = e[0];
        if (c.v.br) continue;
        const sc = e[1] - (per[c.code] || 0) * 0.45;
        if (sc <= bs) continue;
        if (mine.some((m) => Math.hypot(m.x - c.x, m.z - c.z) < q.gap)) continue;
        best = c; bs = sc;
      }
      if (!best) break;
      open(best.v, q);
      mine.push(best); per[best.code] = (per[best.code] || 0) + 1; got[best.code] = (got[best.code] || 0) + 1;
    }
  }
  // ---- everybody else
  for (const c of P) if (!c.v.br && !c.pin) nameIt(c.v, c.code, TAKEN);
  const depts = {};
  for (const b of city.buildings) for (const v of b.venues || []) {
    if (!v.theme || v.br) continue;
    civic(v, b);
    const code = (b.area && b.area.code) || '';
    if (v.kind === 'workshop') nameIt(v, code, TAKEN);
    else if (v.kind === 'atrium') {
      const l = DEPTS[code] || DEPTS._, k = depts[code] = (depts[code] ?? -1) + 1;
      v.name = k < l.length ? l[k] : `${DEPTS._[k % DEPTS._.length]} ${b.area.d.name}`; v.real = true;
    }
  }
}
const UNDERTOW = 'Undertow';
function nameIt(v, code, used, taken = null) {
  const made = UNDER.has(v.kind) && (v.seed >>> 4) % 5 < 2;
  const r = indieName(v.theme.id, code, v.seed, used, { made, taken });
  if (r) { v.name = r.n; v.real = r.real; }
  // (a club the story goes to: it has a name of its own)
  if (v.name === 'The Room') { v.name = UNDERTOW; v.real = false; v.concept = 'bigroom'; }
}
function civic(v, b) {
  const d = b.area && b.area.d.name;
  if (!d) return;
  if (v.theme.id === 'koban') v.name = `${d} Kōban`;
  else if (v.theme.id === 'post') v.name = `${d} Post Office`;
}

// ---- rooms above the street (floors.js), named as they are planned
// how often one of them is a chain's
const CHAIN = { floor: 0.95, dine: 0.8, up: 0.42, desk: 0.1, sky: 0.12 };
export function nameUnit(v, th, b, slot) {
  const a = b.area || { code: '', prime: 0 };
  const r = new RNG(hashInt(v.seed & 0xffffff, 0x5a1) >>> 0);
  if (r.chance(CHAIN[slot] || 0)) {
    const W = v.room.x1 - v.room.x0, D = v.room.z1 - v.room.z0;
    const L = BRANDS.filter((q) => q.th === th.id && a.prime >= NEED[q.tier] * 0.8 && (q.areas[0] === '*' || q.areas.includes(a.code) || slot === 'floor') && suits(THEME[q.th], q, W, D));
    if (L.length) { open(v, r.pick(L)); return; }
  }
  if (v.kind !== 'home' && v.kind !== 'apartment') nameIt(v, a.code, null, TAKEN);
}
