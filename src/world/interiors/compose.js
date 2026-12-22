// Puts one room together: its layout, the walls round the windows that stay free, the street
// front or the door, the door leaves. A generator, so the manager can spread the work over a
// few frames; compose() runs it at once (tests, restoring a save).
import { IB, roomShell, storefront, doorReveal, doorLeaves, reachPass, windowsPass, windowsIn } from './build.js';
import { layout } from './layouts.js';

export function* composeSteps(v) {
  const ib = new IB(v);
  const { Lk, S, Fs, look } = layout(ib);
  // (the furniture first: a window behind a cupboard is walled up, all the others stay)
  Lk.fill(ib);
  ib.home();
  yield;
  if (v.wins) windowsPass(ib);
  roomShell(ib, S);
  if (v.wins && v.wins.length) { windowsIn(ib, S, ib.windowLook || {}); ib.home(); }
  if (v.front) storefront(ib, Fs || {});
  else if (!v.indoor) for (const d of v.doors) if (!d.lift) doorReveal(ib, d, look.frame || '#6a6e72');
  // the doors of the rooms off this hall: their frames, and leaves that stand in for the
  // rooms' own until those are built
  ib.standIns = [];
  if (v.ops) for (const w of ['l', 'r', 'f']) for (const o of v.ops[w] || []) {
    const u = o.unit;
    u.F.use(ib.mb);
    doorReveal(ib, u.doors[0], u.leaf.frame, undefined, ib.mb, ib.amb);
    ib.F.use(ib.mb);
    ib.standIns.push({ u, doors: doorLeaves({ v: u, r: u.room, inner: [], amb: ib.amb }, u.leaf) });
  }
  yield;
  // things out of reach get a longer reach (across a counter) or are dropped
  reachPass(ib);
  yield;
  const doors = doorLeaves(ib, v.leaf || look);
  return { ib, doors, look };
}
export function compose(v) {
  const it = composeSteps(v);
  for (;;) { const r = it.next(); if (r.done) return r.value; }
}
