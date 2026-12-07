import { describe, expect, it } from 'vitest';
import { requiredCorrect, resolveThreshold, scoreTest } from '../src/index.ts';

const answers = (flags: boolean[]) => flags.map((correct, i) => ({ questionId: `q${i}`, correct }));

describe('scoreTest', () => {
  it('passes at exactly the threshold and fails just below', () => {
    expect(scoreTest(answers([true, true, true, true, true, true, true, true, true, false]), 0.85).passed).toBe(true); // 90%
    expect(scoreTest(answers([true, true, true, true, true, true, true, true, false, false]), 0.85).passed).toBe(false); // 80%
  });
  it('handles float edges: 17/20 passes at 0.85, 16/20 does not', () => {
    expect(requiredCorrect(20, 0.85)).toBe(17);
    expect(scoreTest(answers([...Array(17).fill(true), false, false, false]), 0.85).passed).toBe(true);
    expect(scoreTest(answers([...Array(16).fill(true), false, false, false, false]), 0.85).passed).toBe(false);
  });
  it('lists wrong ids, percent and required count', () => {
    const score = scoreTest(answers([true, false, true]), 0.85);
    expect(score).toMatchObject({ correct: 2, total: 3, percent: 67, required: 3, passed: false, wrongQuestionIds: ['q1'] });
  });
  it('never passes an empty test', () => {
    expect(scoreTest([], 0.85)).toMatchObject({ passed: false, ratio: 0, percent: 0 });
  });
  it('defaults to 85% for a missing or invalid ratio', () => {
    for (const bad of [undefined, 0, -1, 1.5, Number.NaN, '0.5']) expect(resolveThreshold(bad)).toBe(0.85);
    expect(resolveThreshold(0.7)).toBe(0.7);
    expect(resolveThreshold(1)).toBe(1);
  });
});
