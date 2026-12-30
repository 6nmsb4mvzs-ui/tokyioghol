// The skeletons of the animals. The sculpting tool (tools/animals) hangs the surfaces on these bones
// and the movement (quadpose.js, birdpose.js) turns them; both read the places of the joints here.
// +z forward, +y up, +x the animal's left; metres, standing.
export const QB = ['hip', 'sp1', 'sp2', 'chest', 'nk1', 'nk2', 'head', 'jaw', 'earL', 'earR', 'lidL', 'lidR', 'eyeL', 'eyeR', 't0', 't1', 't2', 't3', 't4', 't5',
  'FLs', 'FLu', 'FLl', 'FLp', 'FRs', 'FRu', 'FRl', 'FRp', 'HLu', 'HLl', 'HLm', 'HLp', 'HRu', 'HRl', 'HRm', 'HRp'];
export const Q = Object.fromEntries(QB.map((b, i) => [b, i]));

// joints of the left side; the right one is its mirror. tail: where it starts, the length of a link, how it points in the sculpture
export const CAT = {
  hip: [0, 0.226, -0.135], sp1: [0, 0.228, -0.075], sp2: [0, 0.224, 0.005], chest: [0, 0.222, 0.08], nk1: [0, 0.232, 0.14], nk2: [0, 0.262, 0.173], head: [0, 0.284, 0.196], jaw: [0, 0.274, 0.222],
  ear: [0.0225, 0.32, 0.212], eye: [0.018, 0.2968, 0.2466], eyeR: 0.0094, axis: [0.34, 0.06, 0.935],
  hullH: [0, -0.016, -0.01, 0.044, 0.046, 0.052], hullC: [0, -0.036, 0.025, 0.045, 0.052, 0.05], // the trunk round hips and chest: middle from the joint, half widths
  tail: [0, 0.235, -0.182], link: 0.046, tdir: [0, -0.1, -0.995],
  F: { s: [0.021, 0.224, 0.09], u: [0.0275, 0.176, 0.143], l: [0.0335, 0.126, 0.09], p: [0.031, 0.036, 0.103], t: [0.031, 0.011, 0.119] },
  H: { u: [0.03, 0.212, -0.132], l: [0.04, 0.142, -0.09], m: [0.036, 0.066, -0.174], p: [0.034, 0.0135, -0.153], t: [0.034, 0.008, -0.138] },
};

// (many cats of the city have the short, knotted tail)
export const CATS = { cat: CAT, longcat: { ...CAT, tr: 0.016 }, bobcat: { ...CAT, link: 0.0105, tr: 0.013 } };

// a dog, from the measures of a shiba: s size, leg length of the legs, len of the back, neck, hs head, mz muzzle;
// ear: 'up', 'half' (the tip folds over) or 'hang'; what else the sculpture needs is kept in the same place
export function dogBones(o) {
  const { s = 1, leg = 1, len = 1, neck = 1, hs = 1, mz = 1, wide = 1, tl = 1 } = o, Y0 = 0.2;
  const y = (v) => (v < Y0 ? (v < 0.03 ? v : 0.03 + (v - 0.03) * (leg * (Y0 - 0.0) - 0.03) / (Y0 - 0.03)) : v - Y0 * (1 - leg)) * s, z = (v) => (abs(v) < 0.17 ? v * len : v + Math.sign(v) * 0.17 * (len - 1)) * s, p = (a) => [a[0] * s * wide, y(a[1]), z(a[2])], abs = Math.abs;
  const nk1 = p([0, 0.345, 0.175]), n = (dy, dz) => [0, nk1[1] + dy * s * neck, nk1[2] + dz * s * neck], head = n(0.088, 0.066), h = (a) => [a[0] * s * hs, head[1] + a[1] * s * hs, head[2] + (a[2] > 0.07 ? 0.07 + (a[2] - 0.07) * mz : a[2]) * s * hs], e = s * hs;
  const K = { dog: true, o, y, z, h, hip: p([0, 0.335, -0.17]), sp1: p([0, 0.335, -0.08]), sp2: p([0, 0.33, 0.02]), chest: p([0, 0.328, 0.11]), nk1, nk2: n(0.044, 0.034), head, jaw: h([0, -0.012, 0.045]),
    ear: h(o.ear === 'hang' ? [0.043, 0.044, 0.008] : [0.033, 0.054, 0.014]), eye: h([0.0262, 0.0265, 0.0742]), eyeR: 0.0088 * e * (o.eye || 1), axis: [0.44, 0.1, 0.89], flop: o.ear === 'hang', lidA: 1.05, headLow: 0.045 * hs * s,
    hullH: [0, -0.03 * s, 0, 0.062 * s * wide, 0.066 * s, 0.075 * s], hullC: [0, -0.052 * s, 0.03 * s, 0.07 * s * wide, 0.082 * s, 0.07 * s],
    tail: p([0, 0.352, -0.232]), link: 0.043 * s * tl, tdir: [0, -0.1, -0.995], tr: 0.02 * s,
    F: { s: p([0.034, 0.334, 0.112]), u: p([0.042, 0.268, 0.18]), l: p([0.05, 0.196, 0.118]), p: p([0.047, 0.055, 0.137]), t: p([0.047, 0.016, 0.16]) },
    H: { u: p([0.042, 0.312, -0.172]), l: p([0.056, 0.212, -0.11]), m: p([0.05, 0.106, -0.228]), p: p([0.048, 0.02, -0.196]), t: p([0.048, 0.012, -0.172]) } };
  const ns = h([0, 0.004, 0.142]), kr = 0.0098 * e; K.nose = [ns[1], ns[2], kr, h([0, 0, 0.06])[2]]; K.lip = [h([0, -0.0115, 0])[1], h([0, -0.004, 0])[1], h([0, 0, 0.139])[2], 0.0016 * e]; K.mouth = [0, h([0, -0.014, 0])[1], h([0, 0, 0.14])[2]]; K.mark = [head[2] - 0.01 * s, K.tail[2], y(0.21), 0.05 * s]; return K;
}
export const DOGS = {
  shiba: dogBones({ s: 0.96, mz: 0.86, hs: 1.04 }), mutt: dogBones({ s: 1.12, leg: 1.12, mz: 1.18, hs: 0.95, neck: 1.12, wide: 0.92, ear: 'half', tl: 1.25 }), retriever: dogBones({ s: 1.42, leg: 1.04, mz: 1.12, hs: 0.93, neck: 1.1, ear: 'hang', tl: 1.35 }),
  corgi: dogBones({ s: 0.95, leg: 0.5, len: 1.18, mz: 0.95, hs: 1.04, tl: 0.55 }), poodle: dogBones({ s: 0.66, leg: 1.1, mz: 1.15, hs: 1.02, neck: 1.1, wide: 0.92, ear: 'hang', eye: 1.12, tl: 0.8 }), dachs: dogBones({ s: 0.72, leg: 0.46, len: 1.42, mz: 1.28, hs: 1.0, neck: 1.15, ear: 'hang', tl: 1.35 }),
};
