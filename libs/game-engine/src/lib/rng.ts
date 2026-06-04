/**
 * Deterministic, seedable PRNG (mulberry32).
 *
 * The engine threads a numeric seed through state instead of calling
 * `Math.random()`, so any game is fully reproducible from its initial seed —
 * which makes the shuffle/draw/reshuffle logic straightforward to unit test.
 */
export interface Rng {
  /** Next float in [0, 1). */
  next(): number;
  /** Current internal state — use as the seed to resume the sequence. */
  state(): number;
}

export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  return {
    next() {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    state() {
      return a >>> 0;
    },
  };
}

/**
 * Fisher–Yates shuffle that returns a new array plus the advanced seed, so the
 * caller can persist the seed and keep the sequence deterministic.
 */
export function shuffle<T>(items: readonly T[], seed: number): { items: T[]; seed: number } {
  const rng = createRng(seed);
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return { items: arr, seed: rng.state() };
}
