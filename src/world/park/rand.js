// chance, for the things people do in the parks
export const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), rr = (a, b) => a + R() * (b - a), pick = (a) => a[Math.floor(R() * a.length)];
