import { describe, expect, it } from 'vitest';
import type { Lesson, LessonBlock } from '../../src/index.ts';
import { checkTipStandard } from '../../src/testing/index.ts';

const tip = (variant?: 'mnemonic' | 'articulation' | 'pattern' | 'compare' | 'strategy'): LessonBlock =>
  ({ kind: 'tip', text: { vi: 'x' }, ...(variant === undefined ? {} : { variant }) });
const lesson = (id: string, blocks: LessonBlock[]): Lesson => ({ id, blocks, questions: [] }) as unknown as Lesson;
const run = (lessons: Lesson[], options = {}) => checkTipStandard({ lessons }, options);

describe('checkTipStandard', () => {
  const good = lesson('l:good', [tip('pattern'), tip('articulation'), tip('compare'), tip('strategy')]);

  it('accepts a lesson with a why, an articulation, one compare and a final strategy', () => {
    expect(run([good], { requireArticulation: () => true })).toEqual([]);
  });

  it('reports a missing pattern/mnemonic, a missing articulation, a second compare, and a missing or misplaced strategy', () => {
    expect(run([lesson('l:a', [tip('strategy')])])).toHaveLength(1);
    expect(run([lesson('l:b', [tip('mnemonic'), tip('strategy')])], { requireArticulation: () => true })).toHaveLength(1);
    expect(run([lesson('l:c', [tip('mnemonic'), tip('compare'), tip('compare'), tip('strategy')])])).toHaveLength(1);
    expect(run([lesson('l:d', [tip('mnemonic')])])).toHaveLength(1);
    expect(run([lesson('l:e', [tip('mnemonic'), tip('strategy'), tip('mnemonic')])])).toHaveLength(1);
    expect(run([lesson('l:f', [tip('mnemonic'), tip('strategy'), tip('strategy')])])).toHaveLength(1);
  });

  it('treats a tip without a variant as no variant, honours appliesTo, and never throws on odd input', () => {
    expect(run([lesson('l:g', [tip()])])).toHaveLength(2);
    expect(run([lesson('l:g', [tip()])], { appliesTo: () => false })).toEqual([]);
    expect(run([{ id: 'x' } as unknown as Lesson]).length).toBeGreaterThan(0);
  });
});
