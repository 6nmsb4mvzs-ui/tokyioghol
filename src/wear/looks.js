// From the way a person is described (a broad jaw, narrow eyes, fifty years old) to the shapes of
// the stored head (head.js). f.shape: jaw, point, chin, nose, noseW, tip, hump, long, tilt, eyeD,
// cheek, hollow, fat, brow: -1 .. 1; f.eye: 0 round lids, 1 almond, 2 large and round, 3 narrow
// without a fold; f.from: [Asian, European, African]; f.bones: stored shapes on top of all that
const num = (v) => v || 0, pos = (v) => Math.max(0, v), neg = (v) => Math.max(0, -v);
export function bones(f) {
  const s = f.shape || {}, W = f.sex ? 1 : 0, o = {}, add = (k, v) => { if (v) o[k] = (o[k] || 0) + v; }, [as, ca, af] = f.from || [0.8, 0.2, 0], e = f.eye || 0, k = (f.size || 1) - 1, full = (f.full || 1) - 1, wide = (f.wide || 1) - 1, age = num(f.age);
  o.as = as; o.ca = ca; o.af = af;
  add('chinW', num(s.jaw) * 0.7 - num(s.point) * 0.35); add('square', pos(num(s.jaw)) * 0.55); add('headX', num(s.jaw) * 0.12); add('tri', num(s.point) * 0.3); add('chinBone', num(s.jaw) * 0.6);
  add('chinZ', num(s.chin) * 0.8 + (W ? 0 : 0.1)); add('chinH', num(s.chin) * 0.3);
  add('noseZ', num(s.nose) * 1.2); add('noseX', num(s.noseW) * 0.8); add('flare', num(s.noseW) * 0.8); add('nose3', num(s.noseW) * 0.7); add('nose1', num(s.noseW) * 0.3); add('noseL', num(s.nose) * 0.25); add('tip', Math.max(-0.12, num(s.tip) * 0.45)); add('hump', num(s.hump) * 0.8); add('noseCurve', num(s.hump) * 0.3);
  // women's faces: a finer jaw, a face that gets narrow towards the chin
  // calm, even faces: the outline runs from the cheekbone to the chin without a dent, the mouth is closed.
  // Whoever is thin or fine in the jaw already gets less of it, children nearly nothing
  const kid = f.child ? 0.25 : 1, lean = kid * (1 - 0.85 * pos(num(s.hollow))), fine = kid * (1 - 1.6 * Math.min(0.5, neg(num(s.jaw)))), base = (o2) => { for (const q in o2) add(q, o2[q] * kid); };
  if (W) { base({ headX: -0.14, tip: -0.18, noseX: -0.4, nose1: -0.45, nose3: -0.45, cheekBone: 0.1, browY: -0.2, foreZ: -0.2, lowV: -0.3, upV: -0.25, mouthZ: -0.3 }); add('square', -0.2 * fine); add('fat', -0.12 * lean); add('cheekVol', -0.12 * lean); }
  else { base({ headX: 0.07, tip: -0.06, noseX: -0.35, nose1: -0.3, nose3: -0.45, flare: -0.35, browY: -0.3, browZ: 0.05, foreZ: -0.25, eyeH1: 0.12, eyeH2: 0.5, eyeH3: 0.22, lowV: -0.4, upV: -0.4, mouthZ: -0.5 }); add('square', -0.42 * fine); add('fat', -0.02 * lean); add('cheekVol', -0.1 * lean); }
  // the look of the faces: large calm eyes under low straight brows, a short middle of the face, a mouth
  // that is full rather than wide and does not smile by itself, a chin that is narrow but not pointed.
  // It fades with the years
  { const q = (f.child ? 0.35 : 1) * (1 - 0.75 * Math.min(1, age)), L = W ? { eyeS: 0.45, eyeH2: 0.12, browY: -0.22, chinW: -0.4, philtrum: -0.45, noseL: -0.12, mouthX: -0.12, mouthA: -0.3, upH: 0.62, lowH: 0.5, upV: 0.42, lowV: 0.4, headY: -0.12, cheekIn: -0.12, noseX: 0.12 } : { eyeS: 0.35, eyeH2: 0.02, browY: -0.42, chinW: -0.42, philtrum: -0.45, noseX: 0.12, nose3: 0.25, flare: 0.1, mouthX: -0.12, mouthA: -0.36, upH: 0.42, lowH: 0.42, upV: 0.2, lowV: 0.24, headY: -0.12, headX: -0.05, cheekIn: -0.2, square: 0.12 }; for (const k2 in L) add(k2, L[k2] * q); }
  add('headY', num(s.long) * 0.2); add('rect', pos(num(s.long)) * 0.3); add('round', neg(num(s.long)) * 0.4); add('philtrum', num(s.long) * 0.2);
  add('eyeOut', 0.55 * kid - num(s.tilt) * 0.45); add('eyeX', num(s.eyeD) * 0.6); add('browA', num(s.tilt) * 0.2);
  add('cheekBone', num(s.cheek) * 0.45); add('cheekVol', num(s.hollow) * -0.35 + num(s.fat) * 0.5); add('fat', num(s.fat) * 0.55); add('cheekIn', num(s.hollow) * -0.25);
  add('browZ', num(s.brow) * 0.6 - (W ? 0.15 : 0)); add('browY', -num(s.brow) * 0.2);
  // the fold of the lid lies close over the lashes and does not run down to the nose; the eye is as
  // long as the gap between the two
  if (e === 0) { add('foldY', -0.65); add('eyeH2', 0.12); } else if (e === 1) { add('eyeOut', -0.15); add('eyeH3', 0.1); add('foldY', -0.7); } else if (e === 2) { add('eyeH2', 0.4); add('eyeH1', 0.2); add('eyeH3', 0.2); add('foldY', -0.6); } else { add('foldY', -0.95); add('foldB', 0.2); add('eyeH2', -0.1); }
  add('epi', e === 3 ? -0.05 : -0.3); add('eyeZ1', 0.45); add('eyeZ2', 0.45); add('eyeBag', 0.3 * kid);
  add('eyeS', k * 3.2 + (W ? 0.75 : 0.6));
  add('lowV', full * 4 + (W ? 0.2 : 0)); add('upV', full * 4 + (W ? 0.25 : 0)); add('lowH', full * 1.5); add('upH', full * 1.5); add('mouthX', wide * 3);
  // the mouth: small and thin rather than drawn on, and everybody's a little different
  const r = (i) => { const q = Math.sin(num(f.seed) * 91.7 + i * 47.3) * 43758.5453; return (q - Math.floor(q) - 0.5) * 2; }, ma = f.seed ? 1 : 0;
  add('upH', (W ? -0.52 : -0.3) + 0.22 * r(1) * ma); add('lowH', (W ? -0.36 : -0.24) + 0.12 * r(2) * ma); add('bow', 0.3 * r(3) * ma); add('mouthX', (W ? -0.16 : 0.12) + 0.2 * r(4) * ma); add('lowV', (W ? -0.15 : 0.3) + 0.2 * r(5) * ma); add('upV', (W ? -0.15 : 0.35) + 0.2 * r(6) * ma);
  // the stored faces look a little sullen at rest, and have bags under their eyes
  add('mouthA', (W ? 0.32 : 0.46) + 0.1 * r(7) * ma); 
  if (age) { add('old', Math.min(1, age * 0.62)); add('headAge', Math.min(1, age * 0.35)); add('laugh', age * 0.3); add('eyeBag', age * 0.35); add('mouthA', -age * 0.12); }
  if (f.tired) add('eyeBag', f.tired * 0.15);
  if (f.child) o.child = f.child;
  for (const q in f.bones || {}) if (q === 'fem' || q === 'old' || q === 'child') o[q] = f.bones[q]; else add(q, f.bones[q]);
  return o;
}
