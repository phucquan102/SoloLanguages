import { describe, expect, it } from 'vitest';
import { originalIndex, questionSeed, shuffleOrder } from '../src/index.ts';

describe('shuffleOrder', () => {
  it('is a permutation of 0..n-1', () => {
    for (const n of [0, 1, 2, 3, 4, 7]) {
      expect([...shuffleOrder(n, `seed-${n}`)].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i));
    }
  });
  it('is deterministic for the same seed', () => {
    expect(shuffleOrder(4, 'a')).toEqual(shuffleOrder(4, 'a'));
  });
  it('differs across seeds and spreads the first position', () => {
    const firsts = new Set<number>();
    for (let i = 0; i < 60; i += 1) firsts.add(shuffleOrder(3, questionSeed('session', `q-${i}`))[0]!);
    expect(firsts).toEqual(new Set([0, 1, 2]));
  });
  it('differs when the session seed differs', () => {
    const a = Array.from({ length: 20 }, (_, i) => shuffleOrder(4, questionSeed('s1', `q${i}`)).join());
    const b = Array.from({ length: 20 }, (_, i) => shuffleOrder(4, questionSeed('s2', `q${i}`)).join());
    expect(a).not.toEqual(b);
  });
  it('handles invalid counts', () => {
    expect(shuffleOrder(-3, 'x')).toEqual([]);
    expect(shuffleOrder(Number.NaN, 'x')).toEqual([]);
  });
});

describe('originalIndex', () => {
  it('maps display positions back to the authored index', () => {
    const order = shuffleOrder(5, 'map');
    const correct = 2;
    const displayed = order.indexOf(correct);
    expect(originalIndex(order, displayed)).toBe(correct);
  });
  it('rejects out-of-range and non-integer positions', () => {
    const order = shuffleOrder(3, 'x');
    expect(originalIndex(order, 3)).toBeUndefined();
    expect(originalIndex(order, -1)).toBeUndefined();
    expect(originalIndex(order, 1.5)).toBeUndefined();
  });
});
