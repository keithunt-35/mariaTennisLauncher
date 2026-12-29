export type RandomSource = () => number;

/**
 * Deterministic pseudo-random source (xmur3 string hash feeding mulberry32).
 * The same seed string always yields the same sequence, so a draw can be
 * audited and reproduced from its stored random seed.
 */
export function createSeededRandom(seed: string): RandomSource {
  let h = 1779033703 ^ seed.length;
  for (let index = 0; index < seed.length; index += 1) {
    h = Math.imul(h ^ seed.charCodeAt(index), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  let state = (h ^ (h >>> 16)) >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates shuffle returning a new array. */
export function shuffle<Item>(
  items: readonly Item[],
  random: RandomSource,
): Item[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapWith = Math.floor(random() * (index + 1));
    const held = result[index] as Item;
    result[index] = result[swapWith] as Item;
    result[swapWith] = held;
  }
  return result;
}
