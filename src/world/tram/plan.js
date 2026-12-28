// The tram: four lines along the avenues that cross the whole island, laid out as a grid, so
// that one change gets one anywhere. This marks their streets (road.tram: the lanes, the timing of
// the lights and the drawing of the street follow it); network.js runs the cars.
export const TRAM_LINES = [
  { id: 'T1', axis: 'x', c: 220, code: '1', color: '#c8463c' },
  { id: 'T2', axis: 'z', c: -600, code: '2', color: '#2f8f5b' },
  { id: 'T3', axis: 'z', c: 560, code: '3', color: '#2f6fb4' },
  { id: 'T4', axis: 'x', c: -905, code: '4', color: '#c8901e' },
];

export function planTram(city) {
  const R = city.tramRoads = []; city.tramLines = TRAM_LINES;
  for (const L of TRAM_LINES) for (const r of city.roads) if (r.axis === L.axis && r.kind === 'arterial' && r.w === 24 && Math.abs(r.c - L.c) < 0.5) { r.tram = L.id; R.push(r); }
  // the avenue with a tram that (x, z) is on (m: metres to either side of it), or null
  city.tramAt = (x, z, m = 0) => { for (const r of R) if (x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) return r; return null; };
}
