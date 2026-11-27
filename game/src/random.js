// A tiny seeded random source, so a ?seed=N run (and every screenshot) plays
// the same farm every time.

/** Mulberry32: small, fast, and deterministic for a given seed. */
export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return {
    next() {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** Integer in [min, max). */
    int(min, max) {
      return min + Math.floor(this.next() * (max - min));
    },
    /** Pick one entry of an array. */
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
  };
}
