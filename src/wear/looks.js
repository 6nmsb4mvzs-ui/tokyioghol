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
  add('noseZ', num(s.nose) * 1.2); add('noseX', num(s.noseW) * 0.8); add('flare', num(s.noseW) * 0.8); add('nose3', num(s.noseW) * 0.7); add('nose1', num(s.noseW) * 0.3); add('noseL', num(s.nose) * 0.5); add('tip', num(s.tip) * 0.55); add('hump', num(s.hump) * 0.8); add('noseCurve', num(s.hump) * 0.3);
  // women's faces: a finer jaw, a face that gets narrow towards the chin
  if (W) { add('headX', -0.22); add('chinW', -0.45); add('tri', 0.12); add('noseX', -0.15); add('nose3', -0.2); } else { add('headX', -0.08); }
  add('headY', num(s.long) * 0.35); add('rect', pos(num(s.long)) * 0.3); add('round', neg(num(s.long)) * 0.4); add('philtrum', num(s.long) * 0.2);
  add('eyeOut', num(s.tilt) * 0.55); add('eyeX', num(s.eyeD) * 0.6); add('browA', num(s.tilt) * 0.2);
  add('cheekBone', num(s.cheek) * 0.7); add('cheekVol', num(s.hollow) * -0.6 + num(s.fat) * 0.5); add('fat', num(s.fat) * 0.55); add('cheekIn', num(s.hollow) * -0.25);
  add('browZ', num(s.brow) * 0.6 - (W ? 0.15 : 0)); add('browY', -num(s.brow) * 0.2);
  if (e === 0) { add('foldY', 0.25); add('eyeH2', 0.12); } else if (e === 1) { add('eyeOut', 0.35); add('eyeH3', 0.1); add('foldY', 0.1); } else if (e === 2) { add('eyeH2', 0.5); add('eyeH1', 0.25); add('eyeH3', 0.25); add('foldY', 0.3); } else { add('epi', 0.35); add('foldY', -0.4); add('foldB', 0.3); add('eyeH2', -0.15); }
  add('eyeS', k * 3.2 + (W ? 0.25 : 0.05));
  add('lowV', full * 4 + (W ? 0.2 : 0)); add('upV', full * 4 + (W ? 0.25 : 0)); add('lowH', full * 1.5); add('upH', full * 1.5); add('mouthX', wide * 3);
  // the stored faces look a little sullen at rest
  add('mouthA', W ? 0.5 : 0.42);
  if (age) { add('old', Math.min(1, age * 0.62)); add('headAge', Math.min(1, age * 0.35)); add('laugh', age * 0.3); add('eyeBag', age * 0.35); add('mouthA', -age * 0.12); }
  if (f.tired) add('eyeBag', f.tired * 0.4);
  if (f.child) o.child = f.child;
  for (const q in f.bones || {}) if (q === 'fem' || q === 'old' || q === 'child') o[q] = f.bones[q]; else add(q, f.bones[q]);
  return o;
}
