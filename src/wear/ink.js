// Tattoos: where on the body they sit and who has which. A place is given as part, degrees round
// it (0 front, 90 to the right hand side) and height in metres; the size in metres.
// The entries come out as paintSkin wants them: [motif, x, y, size, turn, stretch, colours].
const P = {
  neck: (d, y) => [0.375 + (d / 360) * 0.25, 0.76 + 0.2 * ((1.57 - y) / 0.13), 0.65, 0.5],
  chest: (d, y) => [0.25 + (d / 360) * 0.5, 0.5 * ((1.5 - y) / 0.75), 1.5, 0.86],
  // the right arm's outside is at 90, which is the left arm's inside: so the two arms differ
  arm: (d, y) => [0.125 + (d / 360) * 0.25, 0.5 + 0.5 * ((1.44 - y) / 0.6), 1.2, 1.2],
};
const at = (part, name, d, y, r, rot = 0, col) => { const p = P[part](d, y); return [name, p[0], p[1], r / p[2], rot, p[3], col]; };
const BL = ['26303c'], RED = ['2a2c36', 'b03a34'], OLD = ['3e5668', '3e5668'];
const neck = (...a) => at('neck', ...a), chest = (...a) => at('chest', ...a), arm = (...a) => at('arm', ...a);
// a sleeve: waves and clouds all over, bigger pictures between them
const sleeve = (big, y0 = 1.34, y1 = 0.9) => { const L = []; for (let y = y0, i = 0; y > y1; y -= 0.052, i++) for (const d of [-135, -45, 45, 135]) L.push(arm('waves', d + (i % 2) * 40, y, 0.042, 0, ['24303e'])); return L.concat(big); };

export const INK = {
  kai: [
    neck('swallow', 62, 1.502, 0.021, 0.3, BL), neck('thorns', -78, 1.482, 0.03, 0.15, BL), chest('bat', 0, 1.415, 0.05, 0, BL), chest('script', 38, 1.395, 0.045, -0.1, BL),
    arm('web', 90, 1.13, 0.05, 0, BL), arm('dagger', 90, 1.02, 0.055, Math.PI, RED), arm('rose', 100, 1.24, 0.045, 0.2, RED), arm('snake', -90, 1.02, 0.075, 0, BL), arm('star', -60, 1.13, 0.014, 0.3, BL), arm('cross', 20, 0.945, 0.018, Math.PI, BL), arm('moon', -95, 1.25, 0.034, 0.2, BL), arm('script', 10, 1.05, 0.032, 1.45, BL), arm('8ball', -110, 0.925, 0.015, 0, BL),
  ],
  alex: [arm('cat', 88, 1.03, 0.028, Math.PI + 0.2, ['2a5a4a']), arm('smile', 100, 0.965, 0.015, Math.PI - 0.2, ['2b2e3a']), arm('swallow', -80, 1.2, 0.036, 0, ['27406a', 'b8483a']), arm('script', -95, 1.0, 0.034, 1.5, BL), arm('bolt', 70, 1.2, 0.02, 0.2, BL), arm('star', -120, 0.94, 0.01, 0, BL), arm('star', -70, 0.955, 0.008, 0.4, BL)],
  mio: [neck('moon', 118, 1.512, 0.012, 0.2, BL), arm('flower', -88, 1.0, 0.055, Math.PI, ['31403c', '9c3f4a']), arm('dots', 95, 0.93, 0.02, 0, BL)],
  yuna: [neck('butterfly', -58, 1.497, 0.017, -0.2, ['5a2a5c', 'd0508c']), chest('heart', 20, 1.41, 0.02, 0.15, ['c23a5c']), chest('script', -22, 1.405, 0.035, 0.05, BL), arm('rose', 85, 1.2, 0.045, 0, ['a8325c', '3c6a4c']), arm('bat', -85, 1.05, 0.024, 0, BL), arm('star', 60, 1.06, 0.014, 0, ['c2508a']), arm('star', 100, 1.03, 0.01, 0.4, ['5a6ab8']), arm('star', 80, 0.99, 0.012, 0.2, ['3a9a8a'])],
  moth: [neck('moth', 0, 1.492, 0.03, 0, ['2a2c34', '6a5a48']), arm('eye', 90, 1.06, 0.028, 0, BL), arm('script', -90, 1.0, 0.04, 1.5, BL), arm('moon', 88, 1.2, 0.03, 0, BL)],
  kurose: sleeve([arm('koi', 90, 1.2, 0.075, 0, ['a8382c', 'd8c4a0']), arm('dragon', -90, 1.12, 0.12, 0, ['1e2834', '3a5a50']), arm('koi', 90, 1.0, 0.055, 0.6, ['23303e', 'b8a888'])]).concat([chest('waves', 60, 1.38, 0.06, 0, ['24303e']), chest('waves', -60, 1.38, 0.06, 0, ['24303e'])]),
  jun: [neck('dragon', 72, 1.49, 0.036, 0.2, BL), neck('number', -80, 1.5, 0.014, 0, BL), arm('tribal', 90, 1.24, 0.06, 0, BL), arm('tiger', 90, 1.05, 0.04, 0, RED), arm('barbed', 90, 0.965, 0.045, 0, BL), arm('skull', -90, 1.08, 0.036, 0, BL), arm('dice', -90, 0.97, 0.018, 0.2, BL), chest('eagle', 0, 1.39, 0.09, 0, BL)],
  rei: [neck('swallow', -96, 1.508, 0.016, 0, BL), arm('thorns', 90, 1.0, 0.05, 0, BL), arm('rose', -90, 1.18, 0.04, 0, BL)],
  gen: [arm('swallow', 90, 1.03, 0.034, 0, OLD), arm('dagger', -90, 1.18, 0.05, 0, OLD)],
  tomoe: [arm('flower', -90, 0.97, 0.035, Math.PI, OLD)],
  coin: [neck('dice', 78, 1.5, 0.016, 0.3, BL), neck('script', -70, 1.49, 0.026, 0, BL), arm('8ball', 90, 1.02, 0.022, 0, BL)],
  smile: [neck('smile', 84, 1.502, 0.017, 0.2, BL), neck('barbed', -60, 1.478, 0.034, 0, BL), arm('spider', 90, 1.0, 0.026, 0, BL)],
  // people in the street: black work, and colour
  a: [neck('swallow', 70, 1.5, 0.022, 0.2, BL), neck('script', -74, 1.49, 0.03, 0, BL), chest('moth', 0, 1.4, 0.06, 0, BL), arm('snake', 90, 1.05, 0.09, 0, BL), arm('web', 90, 1.22, 0.055, 0, BL), arm('dagger', -90, 1.02, 0.07, Math.PI, BL), arm('moon', -90, 1.21, 0.045, 0, BL), arm('star', 0, 0.96, 0.018, 0, BL), arm('cross', 180, 1.0, 0.03, Math.PI, BL), arm('eye', 0, 1.14, 0.03, 0, BL)],
  b: sleeve([arm('koi', 90, 1.17, 0.085, 0, ['b03a2c', 'e0c898']), arm('rose', -90, 1.2, 0.07, 0, ['a8303c', '3a6a4c']), arm('rose', -90, 1.02, 0.055, 0.6, ['a8303c', '3a6a4c']), arm('butterfly', 90, 0.98, 0.045, 0, ['27406a', 'd08a3a'])], 1.32, 0.94).concat([neck('rose', -72, 1.495, 0.028, 0, ['a8303c', '3a6a4c']), neck('butterfly', 74, 1.502, 0.02, 0, ['27406a', 'c86a8a']), chest('heart', 24, 1.41, 0.026, 0, ['a8303c'])]),
};
// on the back of the hands: [motif, side (0 back), across, down (mm), size (mm), turn] (HU in hands.js)
export const HAND_INK = {
  kai: [['spider', 0, 2, 52, 13, 0], ['cross', 0, -20, 116, 4.5, 0], ['star', 0, 21, 118, 3.6, 0.2], ['dots', 0, 1, 122, 4.5, 0]],
  moth: [['moon', 0, 0, 52, 11, 0.3]], jun: [['skull', 0, 2, 54, 15, 0], ['dice', 0, 20, 116, 4, 0.2], ['cross', 0, 1, 120, 4.5, 0], ['star', 0, -20, 114, 4, 0]],
  yuna: [['heart', 0, 20, 116, 3.6, 0]], alex: [['smile', 0, 24, 30, 5.5, 0.2]], coin: [['dice', 0, 0, 52, 11, 0.3]], smile: [['smile', 0, 0, 52, 12, 0]],
};
