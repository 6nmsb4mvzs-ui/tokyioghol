// What the player owns at the start, in the style of the reference pictures: thrifted, patched
// and repainted by hand, so without a label or a price.
const own = (id, n, sh, c, o = {}) => ({ id: 'own-' + id, b: '', n, sh, c, p: o.p || null, g: o.g || null, f: o.f || '', eu: 0, shop: null });
export const OWN = [
  own('camo', 'Patched camo zip hoodie', 'zip', ['6c6a48', '4a3b2a'], { p: 'camo', g: [['star', 'b9b2a0', 'chest'], ['skull', 'cfc8b4', 'back']], f: 'denim pocket patch wash' }),
  own('jeans', 'Repainted wide jeans', 'huge', ['64798e', '9a4530'], { f: 'denim wash paint repaint rip whisk' }),
  own('tank', 'Washed black tank', 'tank', ['26262a'], { f: 'wash' }),
  own('belt', 'Studded belt', 'belt', ['1a1a1c'], { f: 'stud leather' }),
  own('tops', 'Worn-out high-tops', 'high', ['d8d2c6', '6a4636'], { f: 'suede wash' }),
  own('band', 'Bone-print thermal', 'ls', ['d6d0c2', '2a2a2e'], { g: [['bones', '2a2a2e']], f: 'waffle wash' }),
  own('cords', 'Black work trousers', 'baggy', ['26262a'], { f: 'work canvas wash' }),
  own('chain', 'Double wallet chain from a flea market', 'chain', ['b9bbc2'], { f: 'curb heavy two' }),
  own('neck', 'Two chains with a cross', 'neck', ['c6c8ce'], { g: [['cross', 'c6c8ce']], f: 'cable l2' }),
  own('cuff', 'Studded leather cuff', 'cuff', ['1a1a1c'], { f: 'pyr2 leather' }),
];
// what people in the story give away
export const GIFTS = [{ ...own('scarf', 'Akari’s scarf', 'scarf', ['8a2f3a', '5a1c24'], { f: 'wool' }), id: 'gift-scarf' }];
export const OUTFIT0 = { outer: 'own-camo', top: 'own-tank', bottom: 'own-jeans', belt: 'own-belt', shoes: 'own-tops', pend: 'own-neck', hip: 'own-chain', wrist: 'own-cuff' };
