// What is made in the background while one plays (streets, rooms, cars) shares one allowance per
// frame, so that three of them never fall into the same frame. Whoever has waited long enough, or
// whose piece is needed right now, gets its turn anyway.
export const WORK = {
  ms: 4.5, used: 0,
  begin() { this.used = 0; },
  add(ms) { this.used += ms; },
  // what is left for somebody who would like `want` ms (at least `least`)
  left(want, least = 1) { return Math.max(least, Math.min(want, this.ms - this.used)); },
};
