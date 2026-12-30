// The squirrel and the turtle, on the same bones as cats and dogs (bones.js) so that they can be
// drawn like them; critterpose.js moves them. +z forward, +y up, +x left; metres.
const LONG = {
  hip: [0, 0.062, -0.055], sp1: [0, 0.066, -0.026], sp2: [0, 0.066, 0.01], chest: [0, 0.062, 0.045], nk1: [0, 0.065, 0.07], nk2: [0, 0.074, 0.086], head: [0, 0.082, 0.099], jaw: [0, 0.079, 0.113],
  ear: [0.0098, 0.1, 0.1095], eye: [0.0125, 0.0918, 0.1238], eyeR: 0.0044, axis: [0.88, 0.16, 0.42], tail: [0, 0.066, -0.078], link: 0.029, tdir: [0, -0.05, -0.999],
  F: { s: [0.0115, 0.064, 0.05], u: [0.0145, 0.045, 0.066], l: [0.0165, 0.0275, 0.047], p: [0.0155, 0.009, 0.058], t: [0.0155, 0.0042, 0.067] },
  H: { u: [0.0165, 0.057, -0.052], l: [0.0225, 0.034, -0.026], m: [0.0205, 0.0125, -0.061], p: [0.0195, 0.0044, -0.037], t: [0.0195, 0.0035, -0.024] },
  nose: [0.0858, 0.1432, 0.0026, 0.126], lip: [0.0806, 0.0812, 0.1412, 0.0006], mark: [0.095, -0.082, 0.03, 0.03],
};
// sculpted long and drawn together afterwards (critters.mjs does the same with every point): short back, big head
export const tight = (p) => { const z = p[2], h = Math.min(1, Math.max(0, (z - 0.074) / 0.024)), k = 1 + 0.13 * h * h * (3 - 2 * h), q = z < -0.05 ? z + 0.0115 : z > 0.04 ? z - 0.0092 : z * 0.77; return [p[0] * k, 0.082 + (p[1] - 0.082) * k, 0.09 + (q - 0.09) * k]; };
const nz = (y, z) => tight([0, y, z]);
export const SQUIRREL = (() => { const o = { ...LONG }; for (const k of ['hip', 'sp1', 'sp2', 'chest', 'nk1', 'nk2', 'head', 'jaw', 'ear', 'eye', 'tail']) o[k] = tight(LONG[k]); for (const k of 'FH') o[k] = Object.fromEntries(Object.entries(LONG[k]).map(([n, v]) => [n, tight(v)])); o.eyeR = LONG.eyeR * 1.13; const [ny, nZ, nr, back] = LONG.nose, [a, b, c, d] = LONG.lip; o.nose = [nz(ny, nZ)[1], nz(ny, nZ)[2], nr * 1.13, nz(0, back)[2]]; o.lip = [nz(a, c)[1], nz(b, c)[1], nz(a, c)[2], d]; o.mark = [LONG.mark[0] - 0.0092, LONG.mark[1] + 0.0115, LONG.mark[2], LONG.mark[3]]; return o; })();
export { LONG as SQUIRREL_LONG };
export const TURTLE = {
  hip: [0, 0.03, 0], sp1: [0, 0.03, 0.02], sp2: [0, 0.03, 0.04], chest: [0, 0.032, 0.06], nk1: [0, 0.033, 0.08], nk2: [0, 0.039, 0.108], head: [0, 0.047, 0.134], jaw: [0, 0.043, 0.142], ear: [0.01, 0.055, 0.14], eye: [0.0112, 0.0545, 0.1575], eyeR: 0.0036, axis: [0.86, 0.25, 0.44],
  tail: [0, 0.022, -0.1], link: 0.008, tdir: [0, -0.2, -0.98],
  F: { s: [0.04, 0.026, 0.06], u: [0.053, 0.026, 0.074], l: [0.081, 0.017, 0.087], p: [0.094, 0.008, 0.103], t: [0.098, 0.006, 0.113] },
  H: { u: [0.052, 0.024, -0.078], l: [0.077, 0.015, -0.094], m: [0.083, 0.011, -0.105], p: [0.089, 0.007, -0.118], t: [0.093, 0.006, -0.13] },
  nose: [0.052, 0.17, 0.0016, 0.16], lip: [0.0445, 0.046, 0.168, 0.0006], mark: [0.13, -0.1, 0.0, 0.03],
};
