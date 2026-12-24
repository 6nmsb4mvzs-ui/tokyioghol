// Moth's list: forty one places where it is warm at night, in the order of how warm they are, as he
// wrote them down. They are on the phone's map from the fifteenth chapter on. `like` is a place of
// the story, the others are walls found in the finished city; at some of them somebody sits at night.
export const MOTH = [
  { like: 'warm1', w: 'Behind the bread factory', t: 34, k: 'flour' },
  { like: 'warm4', w: 'The bath house, back door', t: 33, k: 'soap. they know me' },
  { like: 'grating', w: 'The grating', t: 31, k: 'loud. best one' },
  { like: 'warmwall', w: 'Wall behind the bakery', t: 30, k: 'from three o’clock' },
  { like: 'breadwall', w: 'Flour sacks, Kōenji', t: 29, k: 'ask first' },
  { at: [-1020, 13.17, -919.4, 0], w: 'Behind the pinball hall', t: 28, k: 'ringing', who: 'x3' },
  { at: [-310, 2.22, -1000, -1.57], w: 'Laundry pipe, Ikebukuro', t: 27, k: 'smells of shirts' },
  { like: 'warm2', w: 'Drinks machine, fish market', t: 26, k: 'the back of it, not the front' },
  { at: [-492.3, 4.37, -438, -1.57], w: 'Seven machines in a row', t: 26, k: 'they hum in A', who: 'x1' },
  { like: 'nightdoor', w: 'Hospital, night door', t: 25, k: 'say you are waiting' },
  { at: [-410, 4.78, -710, 1.57], w: 'Kitchen fan', t: 25, k: 'onions' },
  { at: [-434.1, 7.6, -760, 3.14], w: 'Under the karaoke place', t: 24, k: 'one song all night' },
  { at: [-470, 3.74, 240, 1.57], w: 'Club, side wall', t: 24, k: 'you feel it in the back', who: 'x2' },
  { like: 'warm3', w: 'The long wall', t: 23, k: 'keeps the sun till two' },
  { at: [424.3, 0.9, 114, 1.57], w: 'Department store, delivery', t: 23, k: 'clean' },
  { at: [-300, 0.36, -974, -1.57], w: 'Shaft by the car park', t: 23, k: 'dry even in rain' },
  { at: [898, 0.87, 64, -1.57], w: 'Ice factory', t: 22, k: 'strange but true' },
  { at: [-414.3, 8.3, -760, 3.14], w: 'Stairs of the closed bar', t: 22, k: 'nobody', who: 'x4' },
  { at: [-1028, 13.02, -919.6, 0], w: 'Chicken place', t: 21, k: 'you get hungry' },
  { at: [-1002.3, 5.18, -546, -1.57], w: 'Meter cupboard, Nakano', t: 21, k: 'ticks' },
  { like: 'lockers', w: 'Lockers', t: 20, k: 'feet all night' },
  { at: [-398, 4.78, -710, -1.57], w: 'Behind the ice cream sign', t: 20, k: 'pink' },
  { at: [416, 4.16, -780.3, 0], w: 'Arcade, exhaust', t: 20, k: 'smells of coins', who: 'x1' },
  { at: [-426, 2.07, -420, -1.57], w: 'Coach office', t: 19, k: 'suitcases' },
  { at: [-462, 3.99, 246.2, 3.14], w: 'Photo shop vent', t: 19, k: 'hums till one' },
  { at: [396.6, 3.9, -744, -1.57], w: 'Cable shop', t: 19, k: 'quiet' },
  { at: [-1014.7, 6.52, -564, 1.57], w: 'Noodle place, side', t: 18, k: 'he puts a crate out' },
  { at: [138, 7.01, -744.3, 0], w: 'University boiler', t: 18, k: 'term time only', who: 'x3' },
  { at: [-490.3, 4.37, -446, -2.36], w: 'Cinema exit', t: 18, k: 'people come out crying' },
  { at: [108.7, 4.32, -1012, -1.57], w: 'Temple kitchen', t: 17, k: 'rice at five' },
  { at: [-288, 0.39, -979.5, 3.14], w: 'Loading bay, broken light', t: 17, k: 'dark. safe' },
  { at: [910, 0.83, 54.3, 3.14], w: 'Net shed', t: 17, k: 'cats', who: 'x2' },
  { at: [-1036, 4.29, -572, -1.57], w: 'Bicycle cellar', t: 16, k: 'until six' },
  { at: [-498, 3.48, 152, -1.57], w: 'Record shop doorway', t: 16, k: 'deep one' },
  { at: [-402, 4.78, -722.8, 0], w: 'Cold but dry', t: 15, k: 'cold but dry' },
  { at: [128.2, 4.33, -1028, -1.57], w: 'Flower shop, back', t: 15, k: 'buckets' },
  { at: [-332, 4.02, -1060, -1.57], w: 'Station, north side', t: 15, k: 'wind from the left' },
  { at: [-470, 3.62, 232.9, 3.14], w: 'Bank machine', t: 14, k: 'ten minutes, then a voice' },
  { at: [-996, 14.51, -921, 0], w: 'Under the railway', t: 14, k: 'trains. you stop hearing them', who: 'x4' },
  { at: [428, 0.89, 101.1, 0], w: 'Clock shop', t: 13, k: 'all wrong' },
  { like: 'seijocorner', w: 'Bench with a view of a window', t: 11, k: 'not warm. somebody was eating' },
].map((e, i) => ({ ...e, n: i + 1 }));

// who sits there. Nobody says anything; they are there from eleven at night until five
export class Sitters {
  constructor(story) { this.S = story; this.g = story.g; this.on = null; this.t = 0; }
  clear() { if (this.on) { const e = this.on; e.a.show(false); this.S.D.close(e.id); this.on = null; } }
  update(dt) {
    const S = this.S, g = this.g, P = g.player.pos; if (S.co || !S.active || S.D.on || S.busy) { if (this.on) this.clear(); return; } if ((this.t -= dt) > 0) return; this.t = 0.8;
    const h = g.tod.hours, night = h >= 23 || h < 5, far = (e) => { const W = S.D.at(e.id); return Math.hypot(W.gx - P.x, W.gz - P.z); };
    if (this.on) { if (far(this.on) > 95 || (!night && far(this.on) > 25)) this.clear(); return; } if (!night) return;
    for (const e of MOTH) if (e.who && (g.tod.day + e.n) % 3 && far(e) < 70 && !S.D.stages.has(e.id)) { const T = S.D.open(e.id, 'solo', [e.who]), a = S.D.get(e.who); a.take('knees', { snap: true }); a.lookAt = null; this.on = { id: e.id, a, T, n: e.n }; break; }
  }
}
