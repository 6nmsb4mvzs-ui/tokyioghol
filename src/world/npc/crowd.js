// How full a place is at an hour of the day, 0 (nobody) to 1 (as full as it gets): lunch and
// dinner in restaurants, late evening in the bars, after midnight in the clubs, the afternoon
// in the shops, mornings and evenings at the konbini. One value an hour, from midnight on.
const H = {
  eat:   [0.12, 0.07, 0.04, 0.02, 0.02, 0.02, 0.05, 0.12, 0.15, 0.15, 0.25, 0.55, 0.95, 0.85, 0.45, 0.28, 0.28, 0.45, 0.75, 1, 0.95, 0.75, 0.5, 0.25],
  noodle:[0.6, 0.45, 0.3, 0.18, 0.08, 0.04, 0.05, 0.1, 0.12, 0.15, 0.25, 0.6, 1, 0.85, 0.45, 0.3, 0.3, 0.45, 0.7, 0.95, 0.9, 0.8, 0.75, 0.7],
  coffee:[0.05, 0.02, 0, 0, 0, 0.02, 0.12, 0.45, 0.7, 0.6, 0.55, 0.6, 0.75, 0.8, 0.85, 1, 0.9, 0.7, 0.5, 0.4, 0.3, 0.2, 0.12, 0.08],
  pub:   [0.75, 0.55, 0.35, 0.2, 0.08, 0.03, 0, 0, 0, 0, 0, 0.02, 0.05, 0.05, 0.05, 0.08, 0.18, 0.38, 0.62, 0.8, 0.95, 1, 1, 0.9],
  club:  [1, 1, 0.95, 0.8, 0.5, 0.18, 0.03, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.02, 0.05, 0.12, 0.25, 0.45, 0.75],
  mart:  [0.35, 0.22, 0.14, 0.1, 0.12, 0.2, 0.4, 0.75, 0.85, 0.5, 0.42, 0.65, 1, 0.75, 0.5, 0.5, 0.55, 0.7, 0.85, 0.8, 0.65, 0.55, 0.5, 0.42],
  shop:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.2, 0.35, 0.5, 0.62, 0.78, 0.95, 1, 1, 0.9, 0.7, 0.4, 0.1, 0, 0],
  day:   [0, 0, 0, 0, 0, 0, 0, 0.08, 0.4, 0.7, 0.9, 0.85, 0.5, 0.7, 0.95, 1, 0.9, 0.7, 0.45, 0.25, 0.1, 0, 0, 0],
  fun:   [0.35, 0.2, 0.12, 0.06, 0.03, 0, 0, 0, 0.02, 0.08, 0.25, 0.35, 0.45, 0.5, 0.55, 0.62, 0.7, 0.8, 0.9, 1, 1, 0.9, 0.75, 0.55],
};
const OF = { restaurant: 'eat', teishoku: 'eat', food: 'eat', ramen: 'noodle', cafe: 'coffee', izakaya: 'pub', bar: 'pub', lounge: 'pub', club: 'club', konbini: 'mart', minimart: 'mart', clothing: 'shop', vintage: 'shop', boutique: 'shop', store: 'shop', gallery: 'shop', atrium: 'shop', salon: 'day', clinic: 'day', office: 'day', classroom: 'day', service: 'day', studio: 'day', parlor: 'fun', arcade: 'fun', booths: 'fun', stage: 'fun', gym: 'fun' };
// some places are better known than others: 0.72 to 1.08
const known = (v) => { let h = ((v && v.seed) || 0) ^ 0x51ab; for (const c of String((v && v.id) || '')) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); h ^= h >>> 15; return 0.72 + ((h >>> 0) % 1000) / 1000 * 0.36; };
export function crowd(v, hour) {
  const L = H[OF[v.kind]]; if (!L) return 0; const h = ((hour % 24) + 24) % 24, i = Math.floor(h), f = h - i; return Math.min(1, (L[i] * (1 - f) + L[(i + 1) % 24] * f) * known(v));
}
