// The player's figure (figure.js: body, hair and clothes on one skeleton) together with what is
// carried (kit.js): the backpack with the skateboard and spray cans, the umbrella and the phone.
import * as THREE from 'three';
import { paintPack } from './skin.js';
import { buildProps } from './props.js';
import { SCALE } from './ik.js';
import { Figure, makeBones } from './figure.js';
import { PLAYER_FACE } from '../wear/face.js';
import { INK, HAND_INK } from '../wear/ink.js';
import { CUTS } from '../wear/index.js';
import { HAIR0 } from '../shop/styles.js';
import { Builder, buildBag, CHAIN, chainRest, buildBoard, boardBones, buildUmbrella, buildPhone, BOARD, STOW, BAGP, TAGP } from './kit.js';

// ---------------------------------------------------------------- assembly
// look: { hair: { cut, dye, cols }, oldInk } (shop/styles.js, shop/wardrobe.js)
export function buildCharacter(look = { hair: HAIR0, oldInk: true }) {
  const { bones, list } = makeBones();
  const root = new THREE.Group();
  root.add(bones.root);
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(list);
  const fig = new Figure(root, skeleton, { sex: 0, q: 1, face: PLAYER_FACE, skin: { nails: '18181a', under: '2a2a2e', chest: 1, ink: look.oldInk ? INK.kai : [], handInk: look.oldInk ? HAND_INK.kai : [] }, hair: [look.hair.cut, look.hair.cols[0]], hood: true, dyed: true, inked: true, dye: look.hair.dye, cols: look.hair.cols }); if (!look.oldInk) fig.bare = true;
  const { map, rm, nrm } = paintPack();
  const body = new THREE.MeshStandardMaterial({ map, roughnessMap: rm, metalnessMap: rm, normalMap: nrm, roughness: 1, metalness: 1, vertexColors: true, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 });
  // the backpack: its straps are laid over whatever is worn, so it is rebuilt with the clothes. It
  // has two bones of its own: the bag (hangs from the shoulders) and the tag on its zip
  const bagB = new THREE.Bone(), tagB = new THREE.Bone(); bagB.name = 'bag'; tagB.name = 'tag'; bagB.position.set(...BAGP); tagB.position.set(TAGP[0] - BAGP[0], TAGP[1] - BAGP[1], TAGP[2] - BAGP[2]); bagB.add(tagB); bones.chest.add(bagB); root.updateMatrixWorld(true);
  const bl = [bones.spine, bones.chest, bones.clL, bones.clR, bagB, tagB], bbi = {}; bl.forEach((b, i) => { bbi[b.name] = i; });
  const bag = new THREE.SkinnedMesh(new THREE.BufferGeometry(), body);
  bag.castShadow = true; bag.receiveShadow = true; bag.frustumCulled = false;
  bag.bind(new THREE.Skeleton(bl), new THREE.Matrix4());
  root.add(bag);
  bag.userData.own = body; bag.userData.pack = true; fig.near.push(bag);
  // the same bag off the back (pack.js): its shoulder straps on two chains that hang and swing, the
  // top corner pulled open. Only one of the two is drawn
  const chain = [0, 1].map((i) => Array.from({ length: CHAIN }, (_, k) => { const b = new THREE.Bone(); b.name = (i ? 'sR' : 'sL') + k; b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; })), mouthB = new THREE.Bone(); mouthB.name = 'mouth'; mouthB.position.set(0.13 - BAGP[0], 1.4 - 1.22 - BAGP[1], -0.178 - BAGP[2]); bagB.add(mouthB);
  const looseL = [bagB, tagB, mouthB, ...chain[0], ...chain[1]], lbi = {}; looseL.forEach((b, i) => { lbi[b.name] = i; });
  const LG = new Builder(lbi); buildBag(LG, 0.012, true); chain.forEach((c, i) => c.forEach((b, k) => { b.matrixWorld.makeTranslation(...chainRest(i ? 1 : -1, LG.len * k / (CHAIN - 1))); }));
  root.updateMatrixWorld(true);
  const loose = new THREE.SkinnedMesh(LG.finish(), body); loose.castShadow = loose.receiveShadow = true; loose.frustumCulled = false; loose.visible = false; loose.bind(new THREE.Skeleton(looseL), new THREE.Matrix4()); root.add(loose);
  // (the two straps that hold the board: round it while it is there, flat on the bag while it is not)
  const straps = (on) => { bag.userData.full = on; for (const m of [bag, loose]) strapsOf(m, on); }, strapsOf = (q, on) => { const g = q.geometry, { n = 0, m = 0 } = g.userData, all = g.index ? g.index.count : 0; if (on) g.setDrawRange(0, n + m); else g.setDrawRange(n, all - n); };
  const strap = () => {
    let e = 0.004;
    for (const s of ['top', 'outer']) { const it = fig.wear[s], c = it && CUTS[it.sh]; if (c) e = Math.max(e, (c.ch || 0) + 0.006 + (c.puff ? 0.012 : 0)); }
    const BG = new Builder(bbi); buildBag(BG, e);
    bag.geometry.dispose(); bag.geometry = BG.finish(); bag.userData.e = e; straps(bag.userData.full !== false);
  };
  // drawn at about 1.58 m (see SCALE in ik.js); the animation works in the unscaled model space
  root.scale.setScalar(SCALE);
  // the skateboard: its own mesh, living in world space (the animator places it every frame)
  const bb = boardBones(), bi = {}; bb.list.forEach((b, i) => { bi[b.name] = i; });
  const BB = new Builder(bi); buildBoard(BB);
  const board = new THREE.SkinnedMesh(BB.finish(), body); board.add(bb.deck); board.updateMatrixWorld(true); board.bind(new THREE.Skeleton(bb.list), new THREE.Matrix4());
  board.castShadow = true; board.receiveShadow = true; board.frustumCulled = false;
  board.matrixAutoUpdate = false;
  const world = new THREE.Group(); world.name = 'player-props';
  world.add(board);
  const umb = buildUmbrella();
  bones.handR.add(umb);
  const phone = buildPhone(), screen = phone.userData.screen;
  bones.handL.add(phone);
  // (the same places on the bag itself)
  const inv = new THREE.Matrix4().makeTranslation(-BAGP[0], -BAGP[1], -BAGP[2]), stowB = { board: inv.clone().multiply(STOW.board), umb: inv.clone().multiply(STOW.umb) };
  // cigarettes, lighter, smoke
  const props = buildProps(world);
  bones.handL.add(props.pack, props.lighter);
  return {
    root, fig, bag, hips: bones.hips, torso: bones.spine, chest: bones.chest, neck: bones.neck, head: bones.head, hair: bones.hair, pend: bones.pend, hang: bones.hang,
    armL: { g: bones.upL, low: bones.loL, hand: bones.handL }, armR: { g: bones.upR, low: bones.loR, hand: bones.handR },
    fingers: [[bones.f1L, bones.f2L], [bones.f1R, bones.f2R]], index: [[bones.i1L, bones.i2L], [bones.i1R, bones.i2R]], thumb: [[bones.t1L, bones.t2L], [bones.t1R, bones.t2R]],
    cl: [bones.clL, bones.clR], clRest: [bones.clL.position.clone(), bones.clR.position.clone()],
    legL: { g: bones.thL, low: bones.shL, foot: bones.ftL, toe: bones.toL }, legR: { g: bones.thR, low: bones.shR, foot: bones.ftR, toe: bones.toR }, umb, phone, phoneScreen: screen,
    board, boardB: bb, bagB, tagB, loose, mouthB, chain, straps, world, props, stow: STOW, stowB, boardDim: BOARD,
    // what is worn: { slot: item }; resolves when the pictures are painted
    dress(outfit) { const p = fig.set(outfit); strap(); return p; },
    set night(k) { if (body.emissiveIntensity !== k) body.emissiveIntensity = k; fig.night = k; },
    get tris() { return fig.tris + (bag.geometry.index.count + board.geometry.index.count) / 3; },
  };
}
