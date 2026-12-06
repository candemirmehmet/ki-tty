// Seeded shuffle for why options. Mulberry32, the same generator as src/practice/random.ts, written
// again here because the runner may import only from src/engine/ and src/schemas/story.ts.
// Only 32-bit integer operations, so every JavaScript engine gives the same order.

const TWO_POW_32 = 2 ** 32;

/** A seed is a 32-bit whole number: 0 to 2^32 - 1. */
export function isSeed(seed: number): boolean {
  return Number.isInteger(seed) && seed >= 0 && seed < TWO_POW_32;
}

function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
}

/** A new array in a seeded order (Fisher-Yates); the input is not changed. */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const next = mulberry32(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    // A tiny modulo bias over a handful of options is harmless here: only the order must be stable.
    const j = next() % (i + 1);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}
