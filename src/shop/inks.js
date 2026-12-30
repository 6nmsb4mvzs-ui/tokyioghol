// What a tattoo studio has on its wall (the drawings: wear/flash.js), and what a tattoo costs: the
// work is counted by the hour, and the hours come from its size, how dense it is and where it goes.
import { FLASH } from '../wear/flash.js';

// id: [name, how dense it is]
const L = {
  sigil: { sigwing: ['Sigil wings', 0.5], sigspine: ['Sigil spine', 0.55], sigthroat: ['Throat sigil', 0.45], sigarm: ['Running sigil', 0.45], sigheart: ['Thorn heart', 0.45], sigstar: ['Compass sigil', 0.45], sigcross: ['Cross sigil', 0.5], sighand: ['Hand sigil', 0.4], sigeye: ['Sigil eye', 0.45] },
  tribal: { tribalback: ['Lower-back tribal', 0.8], tribalheart: ['Winged heart', 0.7], tribalring: ['Shoulder ring', 0.75], tribalsun: ['Tribal sun', 0.8], tribalflame: ['Tribal flame', 0.85], tribalstar: ['Star and flames', 0.65], tribal: ['Blades', 0.9] },
  flash: { daggerheart: ['Heart and dagger', 1], rosework: ['Rose', 0.95], skull: ['Skull', 0.85], skullrose: ['Skull and roses', 1.1], snakedagger: ['Snake and dagger', 0.95], swallow: ['Swallow', 0.8], anchor: ['Anchor', 0.75], sacredheart: ['Burning heart', 0.95], cherub: ['Heart with wings', 0.7], spider: ['Spider', 0.75], scorpion: ['Scorpion', 0.8], hourglass: ['Hourglass', 0.8], butterfly: ['Butterfly', 0.85], web: ['Spider web', 0.6], dice: ['Dice', 0.7], spade: ['Ace of spades', 0.7], eightball: ['Eight ball', 1], candle: ['Candle', 0.55] },
  japan: { dragon: ['Dragon', 1.25], koi: ['Koi', 1.15], tiger: ['Tiger', 1.1], mask: ['Demon mask', 1.1], snake: ['Snake', 1.05], peony: ['Peony', 1.2], bigwave: ['Wave', 0.8], crane: ['Crane and sun', 0.8], branch: ['Cherry branch', 0.9], lotus: ['Lotus', 0.8], dream: ['Dream (夢)', 0.75], nothing: ['Nothing (無)', 0.75], live: ['To live (生)', 0.7] },
  fine: { starline: ['North star', 0.45], stars3: ['Three stars', 0.6], star: ['Star', 0.7], crescent: ['Moon', 0.6], moonphase: ['Moon phases', 0.5], hush: ['"still here"', 0.4], slow: ['"slowly"', 0.4], sorry: ['"sorry, mum"', 0.4], luck: ['"no luck"', 0.4], nowhere: ['NOWHERE', 0.45], roman: ['XIX', 0.45], cat: ['Cat', 0.35], mushroom: ['Mushroom', 0.6], sprig: ['Sprig', 0.45], paperplane: ['Paper plane', 0.3], smile: ['Smiley', 0.35], bolt: ['Lightning', 0.6], cross: ['Cross', 0.6], pin: ['Safety pin', 0.35], barcode: ['Barcode', 0.5], eye: ['Eye', 0.5], bat: ['Bat', 0.8] },
  band: { bandwire: ['Barbed wire', 0.5], bandthorn: ['Thorns', 0.5], bandtribal: ['Tribal band', 0.7], bandlines: ['Two lines', 0.8], bandwave: ['Wave band', 0.75], bandchain: ['Chain', 0.45] },
};
export const INK_TABS = [['sigil', 'Sigils'], ['tribal', 'Tribal'], ['flash', 'Old school'], ['japan', 'Japanese'], ['fine', 'Small'], ['band', 'Bands']];
export const INKS = []; for (const t in L) for (const id in L[t]) if (FLASH[id]) INKS.push({ id, tab: t, name: L[t][id][0], dense: L[t][id][1] });
const BY = new Map(INKS.map((i) => [i.id, i]));
export const inkOf = (id) => BY.get(id) || null;
// half the size in metres: the smallest and the largest on each part (LIMB in wear/inkmap.js)
export const SIZES = [[0.012, 0.19], [0.008, 0.055], [0.006, 0.05], [0.01, 0.13], [0.01, 0.13], [0.004, 0.045], [0.004, 0.045], [0.012, 0.16], [0.012, 0.16], [0.006, 0.05], [0.006, 0.05]];
export const SIZE0 = [0.075, 0.03, 0.018, 0.045, 0.045, 0.02, 0.02, 0.06, 0.06, 0.022, 0.022];
export const PLACE = ['', 'Neck', 'Head', 'Left arm', 'Right arm', 'Left hand', 'Right hand', 'Left leg', 'Right leg', 'Left foot', 'Right foot'];
export const placeOf = (t) => (t.g === 0 ? (t.n[2] < -0.35 ? (t.p[1] < 1.12 ? 'Lower back' : 'Back') : t.p[1] < 1.16 ? 'Belly' : Math.abs(t.n[0]) > 0.8 ? 'Side' : t.p[1] > 1.42 ? 'Shoulder' : 'Chest') : PLACE[t.g]);
// round: how far it is round the arm or the leg (bands), metres. { eu, h }
export function inkPrice(t, k = 1, round = 0) {
  const I = inkOf(t.m); if (!I) return { eu: 0, h: 0 }; const cm = t.s * 200, area = round ? cm * 0.55 * round * 100 : cm * cm; let h = 0.35 + 0.052 * Math.pow(area, 0.82) * I.dense; if (t.g === 5 || t.g === 6 || t.g === 9 || t.g === 10) h *= 1.3; if (t.g === 1 || t.g === 2) h *= 1.45; if (t.w) h *= 1.25;
  return { eu: Math.max(50, Math.round(h * 85 * k / 5) * 5), h: Math.max(0.5, Math.min(9, Math.round(h * 2) / 2)) };
}
// taking one off with a laser
export const laserPrice = (t) => Math.max(60, Math.round(inkPrice(t).eu * 0.8 / 5) * 5);
export const OLD_LASER = 390;
export const INK_MAX = 40;
const num = (v) => typeof v === 'number' && isFinite(v), vec = (v) => Array.isArray(v) && v.length === 3 && v.every(num);
export function readInk(l) { return (Array.isArray(l) ? l : []).filter((t) => t && BY.has(t.m) && vec(t.p) && vec(t.n) && num(t.r) && num(t.s) && t.s > 0.002 && t.s < 0.3 && Number.isInteger(t.g) && t.g >= 0 && t.g < 11).slice(0, INK_MAX).map((t) => ({ m: t.m, w: t.w ? 1 : 0, p: t.p, n: t.n, r: t.r, s: t.s, g: t.g })); }
