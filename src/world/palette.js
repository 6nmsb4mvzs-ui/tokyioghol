// What every building is made of and painted in, and how well it is kept.
//
// Runs once per building when the layout is planned, after its shells are known. Everything is
// drawn from the position of the lot, not from the planning random streams, so the city itself
// (lots, sizes, floors, doors) stays exactly as it was. A shell gets
//   f.*.L  the wall layer (gfx/houselayers.js)     f.*.t  the colour of that face (sRGB hex)
//   roofT  the colour of its roof                  clean  0 weathered .. 1 freshly painted
// and the building b.look = { frame, sill, door, steel, trim, garden } for the near detail.
import { hashF } from '../core/rng.js';
import { L } from '../gfx/textures.js';

// ---- colours. Muted enough for a Tokyo back street, apart enough to tell the houses by them.
const C = {
  lap: ['#f7f4ec', '#f3dfa6', '#a9c6da', '#a9c2a4', '#dd9f83', '#6d94b0', '#e9bdb6', '#8fbcb2', '#f0cf7c', '#4f7488', '#e0d6e4', '#c9d6bd'],
  render: ['#f8efdc', '#f6d9ad', '#eab58c', '#f2d88a', '#cfe0c2', '#b9d5df', '#f0c8c0', '#dfa36f', '#e6ccc4', '#c98a66', '#a9cbbd', '#f4e6c0'],
  rib: ['#2e4260', '#35503f', '#46484c', '#6d3238', '#8ba0ac', '#eef0f0', '#2b6070', '#9a5f3a', '#5f6f4c', '#c9a24a'],
  duo: ['#f8f4ea', '#f2dfae', '#b3cfdf', '#b7ccaa', '#efb89a', '#54708c', '#e4b4b0', '#7fa9a0'],
  cedar: ['#f8f6f0', '#f8f6f0', '#ece4d2', '#48525c', '#34506c', '#8fae96', '#d9936c', '#a8c4d2'],
  brick: ['#b95a3c', '#c97a4c', '#94503c', '#dcb48a', '#efe9de', '#8a6250', '#b5a596', '#a8453a'],
  accent: ['#2f7f86', '#3f74b0', '#bd4a38', '#4f8a54', '#dc9f2c', '#77508c', '#2f4f74', '#c96a86', '#3a8f7a'],
  timber: ['#46301f', '#6a3022', '#2e2f31', '#2f5140', '#7a5432', '#38485a'],
  plaster: ['#f8f1e2', '#edce92', '#e8bc90', '#dee2cc', '#f4e2c4', '#de9f7c', '#c8dcd8', '#eac6b0'],
  copper: ['#72ae95', '#86bfa9', '#5f9c8f', '#94bd9c', '#b0714a', '#4f8a86'],
  glaze: ['#1f8060', '#2f64b4', '#9a3232', '#e2a832', '#3cabaa', '#f4ead0', '#ec9d9c', '#34383e', '#d96c34', '#a9d0b8', '#5b4a86', '#6fa0cc'],
  painted: ['#f6bca2', '#f7d77e', '#a2d6c9', '#93bfe2', '#ec937c', '#faf6ec', '#dcd0e6', '#3f7484', '#e8c2cc', '#62a88c', '#d9d2c2'],
  loud: ['#e8694a', '#f2b632', '#2f9c94', '#3f6fc0', '#d4568a', '#7f6cae', '#3f9a5c', '#f08a4c'],
  tin: ['#6f9cc4', '#74ab88', '#c0674e', '#e6e2d4', '#8f9aa4', '#d8b56a', '#5f8a94'],
  peel: ['#f0dcb8', '#eab894', '#cddcb8', '#f4e8c8', '#bcd4e0', '#eabcb4'],
  mosaic: ['#4f9a92', '#b98a5c', '#6f90ba', '#d8ad5a', '#a85a50', '#8fb08a', '#e8e0cc'],
  soft: ['#fdfaf4', '#f8efdf', '#f2f3f0', '#f6e6d2', '#e6eef0', '#eef0e2', '#f6e2da'],
  steel: ['#c4553c', '#2f7f7f', '#3f6494', '#e4e2da', '#5a8a5c', '#d9a03a', '#4c5258', '#8fc0b4', '#8a4a3a'],
  door: ['#2f6f78', '#b8472f', '#d29a34', '#34527a', '#4f7f52', '#8a5a38', '#6a4226', '#3a3e44', '#a83f52', '#e6e0d2'],
  roof: ['#b9583a', '#9a4634', '#c47a4c', '#3f6a7c', '#4a525c', '#5d7d5e', '#34405a', '#8a5f4a', '#7a3440', '#a9a59c'],
  roofM: ['#ffffff', '#d2705a', '#86b8a8', '#94b8dc', '#6e747c', '#c9b890'],
  blank: ['#ffffff', '#f8e2bc', '#cfe2e8', '#f2cdb2', '#d6e2c0', '#f6eacb', '#ecd2cc', '#fdf6e6', '#b4ccd6', '#e6b896'],
  shutter: ['#ffffff', '#ffffff', '#a8d0c0', '#a4c0e0', '#f4e2b8', '#e0a08a', '#c8ccd0', '#8fb09c', '#d8b8a0'],
  shop: ['#ffffff', '#ffe4c8', '#e8f0ff', '#f0d8c8', '#dcecd8'],
  machiya: ['#ffffff', '#d8a890', '#8f7a6c', '#b88a6a', '#c8c4ba', '#a06850'],
};
const FRAME = { white: '#eeece6', brown: '#6a5242', dark: '#33363a', cream: '#efe4c8', alu: '#c4c8cc', timber: '#4e3a2a' };

// ---- wall kinds: layer, colours, frame of the windows, sill, plain layer for the gable
//      (with its metres per repeat), trim colour and how well kept (from .. to)
const W = {
  lap: { L: 'F_HOUSE_WHITE', c: 'lap', fr: 'white', gable: 'PAINT', keep: [0.55, 1] },
  render: { L: 'F_HOUSE_BEIGE', c: 'render', fr: 'brown', gable: 'PAINT', keep: [0.4, 0.95] },
  rib: { L: 'F_HOUSE_DARK', c: 'rib', fr: 'dark', gable: 'CORRUGATED', keep: [0.7, 1] },
  duo: { L: 'F_DUO', c: 'duo', fr: 'white', gable: 'PAINT', keep: [0.55, 1] },
  cedar: { L: 'F_CEDAR', c: 'cedar', fr: 'dark', gable: 'PAINT', keep: [0.7, 1] },
  brick: { L: 'F_BRICK', c: 'brick', fr: 'white', gable: 'PAINT', gableC: '#f4efe4', keep: [0.4, 0.9] },
  shutters: { L: 'F_SHUTTERS', c: 'accent', fr: 'cream', gable: 'PAINT', gableC: '#f6ecd6', keep: [0.55, 1] },
  timber: { L: 'F_TIMBER', c: 'timber', fr: 'timber', gable: 'PAINT', gableC: '#f4ead4', keep: [0.45, 0.9] },
  wainscot: { L: 'F_WAINSCOT', c: 'plaster', fr: 'timber', gable: 'PAINT', keep: [0.4, 0.9] },
  tin: { L: 'F_TIN', c: 'tin', fr: 'alu', gable: 'CORRUGATED', keep: [0.1, 0.5], old: true },
  peel: { L: 'F_STUCCO_PEEL', c: 'peel', fr: 'alu', gable: 'PAINT', keep: [0, 0.35], old: true },
  mortar: { L: 'F_MORTAR_OLD', c: 'blank', fr: 'alu', gable: 'F_BLANK_DARK', keep: [0, 0.2], old: true },
  mosaic: { L: 'F_MOSAIC', c: 'mosaic', fr: 'alu', keep: [0.35, 0.85] },
  machiya: { L: 'F_WOOD_MACHIYA', c: 'machiya', fr: 'timber', keep: [0.4, 0.9] },
  lattice: { L: 'F_LATTICE', c: 'plaster', fr: 'timber', keep: [0.4, 0.9] },
  copper: { L: 'F_COPPER', c: 'copper', fr: 'cream', keep: [0.3, 0.8] },
  glaze: { L: 'F_GLAZE', c: 'glaze', fr: 'white', keep: [0.6, 1] },
  blocks: { L: 'F_BLOCKS', c: 'accent', fr: 'white', keep: [0.65, 1] },
  painted: { L: 'F_PAINTED', c: 'painted', fr: 'white', keep: [0.55, 1] },
  loud: { L: 'F_PAINTED', c: 'loud', fr: 'white', keep: [0.6, 1] },
};
const HOUSES = {
  default: { lap: 17, render: 17, rib: 12, duo: 11, cedar: 12, brick: 8, shutters: 7, wainscot: 7, tin: 4, peel: 4, timber: 1 },
  suburb: { lap: 19, render: 16, rib: 10, duo: 15, cedar: 12, brick: 10, shutters: 10, wainscot: 3, tin: 1, peel: 1, timber: 3 },
  seaside: { lap: 27, render: 14, rib: 5, duo: 6, cedar: 9, brick: 3, shutters: 17, wainscot: 6, tin: 6, peel: 5, timber: 2 },
  oldtown: { lap: 6, render: 16, rib: 5, duo: 3, cedar: 6, brick: 3, shutters: 2, wainscot: 34, tin: 10, peel: 7, timber: 8 },
  alt: { lap: 17, render: 13, rib: 13, duo: 5, cedar: 10, brick: 9, shutters: 7, wainscot: 5, tin: 11, peel: 8, timber: 2 },
};
HOUSES.shotengai = HOUSES.oldtown;
const BLOCKS = {     // little bars and eateries, pencil buildings: what replaces the planned tiles
  izakaya: { keepPlan: 26, glaze: 17, timber: 10, copper: 7, lattice: 9, painted: 8, brick: 9, machiya: 7, mortar: 4, tin: 3 },
  izakayaOld: { keepPlan: 14, glaze: 13, timber: 15, copper: 16, lattice: 16, painted: 4, brick: 6, machiya: 9, mortar: 5, tin: 2 },
  izakayaAlt: { keepPlan: 20, glaze: 18, timber: 4, copper: 5, lattice: 4, loud: 18, brick: 10, tin: 9, mortar: 8, painted: 4 },
  pencil: { keepPlan: 44, glaze: 14, blocks: 12, painted: 15, brick: 7, mosaic: 5, mortar: 3 },
  pencilOld: { keepPlan: 34, glaze: 12, copper: 10, painted: 13, brick: 9, mosaic: 11, mortar: 8, lattice: 3 },
  pencilAlt: { keepPlan: 28, glaze: 14, blocks: 8, loud: 22, brick: 9, mosaic: 9, mortar: 10 },
  machiya: { machiya: 42, lattice: 26, timber: 14, copper: 18 },
};
const isOldTown = (dt) => dt === 'oldtown' || dt === 'shotengai';

// position-hashed dice of a lot
export class Dice {
  constructor(b) { this.x = Math.round(b.lot.x0 * 10); this.z = Math.round(b.lot.z0 * 10); }
  f(salt) { return hashF(this.x, this.z, 0xc010 + salt * 37); }
  of(a, salt) { return a[Math.floor(this.f(salt) * a.length) % a.length]; }
  weigh(t, salt) {
    let sum = 0; for (const k in t) sum += t[k];
    let q = this.f(salt) * sum;
    for (const k in t) { q -= t[k]; if (q < 0) return k; }
    return Object.keys(t)[0];
  }
}
const mix = (a, b, t) => {
  const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), m = (s) => Math.round(((p >> s) & 255) * (1 - t) + ((q >> s) & 255) * t);
  return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1);
};
const SHUT = new Set([L.G_SHUTTER, L.G_SHUTTER_OLD, L.G_GRILLE, L.G_GARAGE]), KEYS = ['n', 'e', 's', 'w'];
// new face objects (sides of a shell share theirs) with a layer and a colour
const recast = (s, fn) => { const seen = new Map(), o = {}; for (const k of KEYS) { const f = s.f[k]; if (!f) { o[k] = f; continue; } if (!seen.has(f)) seen.set(f, fn(f, k)); o[k] = seen.get(f); } s.f = o; };

export function dressPalette(b) {
  const d = new Dice(b), dt = b.dt, main = b.shells[0];
  if (!main) return;
  const look = b.look = { frame: null, sill: null, door: d.of(C.door, 1), steel: d.of(C.steel, 2), trim: d.of(C.soft, 3), garden: d.f(4) };
  const keepOf = (w, salt = 5) => { const k = W[w].keep; return k[0] + (k[1] - k[0]) * d.f(salt); };
  const wearSigns = (w) => { look.frame = FRAME[W[w].fr]; look.sill = W[w].fr === 'white' || W[w].fr === 'cream' ? '#f0ece2' : null; look.w = w; };

  // a pitched or flat house in one of the house walls
  const house = (s, table, salt) => {
    const w = d.weigh(table, salt), k = W[w], col = d.of(C[k.c], salt + 1), layer = L[k.L];
    recast(s, (f) => ({ ...f, L: layer }));
    s.tint = col; s.clean = keepOf(w, salt + 2);
    if (s.pitched) {
      s.gable = L[k.gable]; s.gableC = k.gableC || col;
      roofOf(s, w, salt + 3);
    }
    return w;
  };
  const roofOf = (s, w, salt) => {
    const q = d.f(salt);
    if (s.roof === L.ROOF_METAL) { s.roofT = w === 'rib' ? '#6e747c' : d.of(C.roofM, salt + 1); return; }
    // half of the tiled roofs in a real colour, the others in the old grey, blue and brown
    if (w === 'shutters' ? q < 0.9 : w === 'wainscot' || w === 'timber' ? q < 0.25 : q < 0.55) { s.roof = L.ROOF_TILE_PALE; s.roofT = w === 'shutters' ? d.of(C.roof.slice(0, 3), salt + 1) : d.of(C.roof, salt + 1); }
  };
  // the street faces of a block get a wall kind, the blind sides a pale paint that goes with it
  const block = (s, w, salt) => {
    const front = main.f[b.front] ? main.f[b.front].L : -1, side = d.of(C.blank, salt + 6);
    const k = w === 'keepPlan' ? null : W[w], col = k ? d.of(C[k.c], salt + 1) : null;
    recast(s, (f) => {
      const L0 = f.L, blind = L0 === L.F_BLANK || L0 === L.F_BLANK_ALC || L0 === L.F_BLANK_MORTAR;
      if (blind) return { ...f, L: L0 === L.F_BLANK_MORTAR && d.f(salt + 7) < 0.6 ? L.F_BLANK : L0, t: L0 === L.F_BLANK_MORTAR ? mix(side, '#c8c0b0', 0.5) : col && (w === 'painted' || w === 'loud') ? mix(col, '#ffffff', 0.35) : side };
      if (!k || L0 !== front) return { ...f, t: planTint(L0, salt) };
      return { ...f, L: L[k.L], t: col };
    });
    s.clean = k ? keepOf(w, salt + 2) : OLDL.has(front) ? d.f(salt + 2) * 0.4 : 0.35 + 0.65 * d.f(salt + 2);
  };
  // colours for the tiled and panelled walls the plan chose
  const planTint = (layer, salt) => {
    if (layer === L.F_TILE_WHITE || layer === L.F_COMMERCIAL || layer === L.F_APT_PLAIN) return d.of(C.painted.concat(C.soft), salt + 8);
    if (layer === L.F_MOSAIC) return d.of(C.mosaic, salt + 8);
    if (layer === L.F_STUCCO_PEEL) return d.of(C.peel, salt + 8);
    if (layer === L.F_TIN) return d.of(C.tin, salt + 8);
    if (layer === L.F_WOOD_MACHIYA) return d.of(C.machiya, salt + 8);
    if (layer === L.F_HOUSE_DARK) return d.of(C.rib, salt + 8);
    return d.of(['#ffffff', '#ffffff', '#fff2e0', '#f0f6fa', '#f6ecf0'], salt + 8);
  };
  const OLDL = new Set([L.F_MORTAR_OLD, L.F_STUCCO_PEEL, L.F_TIN]);

  const type = b.type;
  if (type === 'house') {
    const w = house(main, HOUSES[dt] || HOUSES.default, 10);
    wearSigns(w);
    look.wall = d.f(16); look.colour = main.tint;
  } else if (type === 'apaato') {
    // walk-ups: pale boards, bright steel stairs and doors
    const w = d.weigh({ lap: 38, render: 30, painted: 0, tin: 10, peel: 6, rib: 10, wainscot: 6 }, 10), col = d.of(w === 'lap' || w === 'render' ? C[W[w].c].concat(C.soft) : C[W[w].c], 11);
    const wall = w === 'rib' ? d.of(C.soft, 12) : mix(col, '#ffffff', w === 'tin' || w === 'peel' ? 0.3 : 0.12);
    recast(main, (f) => (f.L === L.F_APT_CORRIDOR ? { ...f, t: wall } : { ...f, L: L[W[w].L], t: col }));
    main.tint = col; main.clean = keepOf(w, 13); main.roofT = d.of(C.roofM, 14);
    look.frame = FRAME[W[w].fr]; look.w = w;
  } else if (type === 'apartment') {
    // flats: a pale or coloured body, the balcony and corridor parapets in a second colour
    const q = d.f(10), body = q < 0.5 ? d.of(C.soft, 11) : q < 0.8 ? d.of(C.painted, 11) : d.of(C.render, 11);
    const side = d.f(12) < 0.3 ? 'brick' : d.f(12) < 0.52 ? 'mosaic' : d.f(12) < 0.7 ? 'glaze' : null;
    const sideC = side ? (side === 'brick' ? d.of(C.brick, 13) : side === 'mosaic' ? d.of(C.mosaic, 13) : d.of(C.glaze, 13)) : body;
    const keep = 0.35 + 0.65 * d.f(14);
    for (const s of b.shells) {
      if (s.annex) continue;
      recast(s, (f) => (f.L === L.F_APT_CORRIDOR || f.L === L.F_APT_BALCONY ? { ...f, t: body } : { ...f, L: side === 'brick' ? L.F_TILE_BROWN : side ? L[W[side].L] : L.F_APT_PLAIN, t: side === 'brick' ? mix(sideC, '#ffffff', 0.45) : sideC }));
      s.clean = keep;
    }
    b.tint = d.f(15) < 0.45 ? (side ? mix(sideC, '#ffffff', 0.2) : d.of(C.accent.concat(C.painted), 16)) : mix(body, '#ffffff', 0.3);
    b.painted = true;
    look.frame = FRAME.white; look.clean = keep;
  } else if (type === 'machiya') {
    const w = d.weigh(BLOCKS.machiya, 10), k = W[w], col = d.of(C[k.c], 11), sideC = w === 'lattice' || w === 'wainscot' ? col : d.of(C.plaster, 12);
    recast(main, (f, n) => (f.g >= 0 ? { ...f, L: L[k.L], t: col } : { ...f, L: L.F_WAINSCOT, t: sideC }));
    main.clean = keepOf(w, 13); main.gable = L.PAINT; main.gableC = sideC;
    wearSigns(w); look.frame = FRAME.timber;
    if (d.f(14) < 0.25) { main.roof = L.ROOF_TILE_PALE; main.roofT = d.of(C.roof.slice(1), 15); }
  } else if (type === 'izakaya' || type === 'pencil') {
    const t = type + (dt === 'alt' ? 'Alt' : isOldTown(dt) ? 'Old' : ''), glassy = main.f[b.front].L === L.F_GLASS_DARK;
    const w = glassy && d.f(9) < 0.6 ? 'keepPlan' : d.weigh(BLOCKS[t], 10);
    for (const s of b.shells) if (!s.annex) block(s, w, 20);
    if (w !== 'keepPlan') wearSigns(w);
  } else if (type === 'commercial' && dt !== 'upscale') {
    // shop blocks: every third one painted, tiled or panelled in a colour
    const w = d.weigh(dt === 'alt' ? { keepPlan: 45, loud: 30, glaze: 15, blocks: 10 } : { keepPlan: 68, blocks: 13, glaze: 9, painted: 10 }, 10);
    for (const s of b.shells) if (!s.annex) block(s, w, 20);
    if (w !== 'keepPlan') wearSigns(w);
  } else {
    // everything else keeps its walls; only its upkeep varies
    const k = { tower: [0.6, 1], office: [0.4, 1], dept: [0.7, 1], commercial: [0.7, 1], hotel: [0.4, 0.9], konbini: [0.75, 1], warehouse: [0, 0.6], factory: [0, 0.6] }[type] || [0.2, 0.8];
    const keep = k[0] + (k[1] - k[0]) * d.f(10);
    for (const s of b.shells) if (!s.annex) s.clean = keep;
  }

  // back-yard houses, little blocks and sheds
  b.shells.forEach((s, i) => {
    if (!s.annex) return;
    const salt = 40 + i * 9;
    if (s.shed) { s.tint = d.of(C.tin.concat(C.blank), salt); s.clean = 0.2 + 0.7 * d.f(salt + 1); s.roofT = d.of(C.roofM, salt + 2); }
    else if (s.pitched) house(s, HOUSES[dt] || HOUSES.default, salt);
    else if (type === 'house') { recast(s, (f) => ({ ...f, L: main.f.n.L })); s.tint = main.tint; s.clean = main.clean; }  // extension of the house itself
    else { const c = d.of(C.painted.concat(C.soft), salt); recast(s, (f) => (f.L === L.F_BLANK ? { ...f, t: mix(c, '#ffffff', 0.4) } : { ...f, t: f.L === L.F_APT_PLAIN ? c : '#ffffff' })); s.clean = 0.3 + 0.7 * d.f(salt + 1); }
  });
  // the back of a shop towards an alley: shutters that are never opened, bare plaster, no display
  const E = b.lot.block && b.lot.block.edges, tc = b.lot.touch, GLASS = [L.G_SHOP, L.G_RESTAURANT, L.G_LOBBY, L.G_APT_ENTRANCE, L.G_WOODSHOP], neat = dt === 'upscale' || dt === 'towers' || dt === 'office';
  if (E && tc && type !== 'konbini') b.shells.forEach((s, i) => { if (s.y0 < 0.5) KEYS.forEach((k, j) => {
    const f = s.f[k]; if (!f || k === b.front || !tc[k] || !E[k] || E[k].kind !== 'alley' || !GLASS.includes(f.g)) return;
    const q = d.f(70 + i * 5 + j), g = neat ? (q < 0.4 ? L.G_SHUTTER : q < 0.75 ? L.F_BLANK_ALC : f.g) : q < 0.36 ? L.G_SHUTTER_OLD : q < 0.58 ? L.G_SHUTTER : q < 0.64 ? L.G_GRILLE : L.F_BLANK_MORTAR;
    if (g !== f.g) s.f = { ...s.f, [k]: { ...f, g, gt: SHUT.has(g) ? undefined : mix(d.of(C.blank, 75), '#a89f8c', 0.55) } };
  }); });
  // ground floors: painted roller shutters, warmer and cooler timber
  for (const s of b.shells) for (const k of KEYS) { const f = s.f[k]; if (f && f.g >= 0 && f.gt === undefined) f.gt = SHUT.has(f.g) ? d.of(C.shutter, 30) : f.g === L.G_RESTAURANT || f.g === L.G_WOODSHOP ? d.of(C.shop, 31) : '#ffffff'; }
  b.clean = main.clean ?? 0.5;
}
