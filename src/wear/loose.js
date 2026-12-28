// How a mesh says how loose a point hangs (read by the shaders of gfx/air.js): the whole part is
// which lock it belongs to (0..7), the rest the free length behind it, half a metre and more = 1
export const loose = (len, r) => Math.floor(r * 7.99) + Math.min(0.98, Math.max(0, len) * 2);
