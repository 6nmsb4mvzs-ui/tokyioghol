// Station nameboards: the stations either side of each station along its line, and which of
// the two board faces (previous station on the left or on the right) suits a board whose
// image reads to the right along a given direction.

// station id -> { st, prev, next, color } along each passenger line's first leg
export function stationNeighbours(T) {
  if (T._nb) return T._nb;
  const nb = {};
  for (const r of T.trains) {
    if (r.freight) continue;
    const st = r.legs[0].stops.map((q) => q.st).filter(Boolean);
    const n = st.length;
    st.forEach((s, i) => {
      if (nb[s.id]) return;
      const prev = r.closed ? st[(i - 1 + n) % n] : st[i - 1] || null;
      const next = r.closed ? st[(i + 1) % n] : st[i + 1] || null;
      nb[s.id] = { st: s, prev, next, color: r.color, code: r.code };
    });
  }
  return (T._nb = nb);
}

// the atlas key of the board for station st whose image's right points along (rx, rz)
export function boardKey(T, st, rx, rz) {
  const n = T && stationNeighbours(T)[st.id];
  if (!n) return 'station_' + st.id;
  const ref = n.next || n.prev, sg = n.next ? 1 : -1;
  if (!ref) return 'station_' + st.id;
  const nextRight = ((ref.x - st.x) * rx + (ref.z - st.z) * rz) * sg > 0;
  return 'stationnb_' + st.id + '_' + (nextRight ? 0 : 1);
}
