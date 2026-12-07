/** FNV-1a 32-bit hash of a string; the seed source for deterministic shuffles. */
function hash(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: small seeded PRNG returning floats in [0, 1). */
function prng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic permutation of 0..count-1 for `seed`. `order[displayIndex]` is the original index shown at that
 * position. The same seed always gives the same order; different seeds give different orders.
 */
export function shuffleOrder(count: number, seed: string): readonly number[] {
  const size = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const order = Array.from({ length: size }, (_, index) => index);
  const random = prng(hash(seed));
  for (let i = size - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
}

/** Maps a display position back to the original option index; undefined when out of range. */
export function originalIndex(order: readonly number[], displayIndex: number): number | undefined {
  return Number.isInteger(displayIndex) ? order[displayIndex] : undefined;
}

/** Seed for one question within one session/attempt: stable across re-renders, different across questions. */
export const questionSeed = (sessionSeed: string, questionId: string): string => `${sessionSeed}\u0000${questionId}`;

/** Seeded PRNG returning floats in [0, 1); the same seed string always yields the same sequence. */
export const seededRandom = (seed: string): (() => number) => prng(hash(seed));
