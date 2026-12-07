import { describe, expect, it } from 'vitest';
import { addDays, BOX_INTERVAL_DAYS, clampBox, emptyProgress, initialSrs, isDue, progressReducer, reviewedSrs } from '../src/index.ts';

describe('SRS-lite', () => {
  it('uses intervals 0, 1, 3, 7, 14 days for boxes 1-5', () => {
    expect(BOX_INTERVAL_DAYS).toEqual([0, 1, 3, 7, 14]);
  });
  it('correct moves up one box and schedules by the new box; box 5 stays', () => {
    let s = initialSrs('2026-01-01');
    const seen: [number, string][] = [];
    for (let i = 0; i < 5; i += 1) { s = reviewedSrs(s, true, '2026-01-01'); seen.push([s.box, s.due]); }
    expect(seen).toEqual([[2, '2026-01-02'], [3, '2026-01-04'], [4, '2026-01-08'], [5, '2026-01-15'], [5, '2026-01-15']]);
  });
  it('wrong goes back to box 1 and is due the same day', () => {
    expect(reviewedSrs({ box: 4, due: 'x' }, false, '2026-03-10')).toEqual({ box: 1, due: '2026-03-10' });
  });
  it('is due when next review <= today', () => {
    expect(isDue({ box: 2, due: '2026-01-05' }, '2026-01-05')).toBe(true);
    expect(isDue({ box: 2, due: '2026-01-05' }, '2026-01-04')).toBe(false);
    expect(isDue({ box: 2, due: '2026-01-05' }, '2026-02-01')).toBe(true);
  });
  it('adds days across month and year ends and tolerates bad keys', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('bad', 3)).toBe('bad');
    expect(clampBox(0)).toBe(1);
    expect(clampBox(9)).toBe(5);
    expect(clampBox(Number.NaN)).toBe(1);
  });
  it('reducer applies review answers without XP', () => {
    const learned = progressReducer(emptyProgress(), { type: 'lesson-completed', lessonId: 'l', quest: { id: 'q', xp: 0, lessonIds: ['zz'] }, at: '2026-01-01', vocabIds: ['a'] });
    const s1 = progressReducer(learned, { type: 'review-answered', vocabId: 'a', correct: true, at: '2026-01-02' });
    expect(s1.vocab.a).toMatchObject({ box: 2, due: '2026-01-03', right: 1, wrong: 0, lastAt: '2026-01-02' });
    const s2 = progressReducer(s1, { type: 'review-answered', vocabId: 'a', correct: false, at: '2026-01-03' });
    expect(s2.vocab.a).toMatchObject({ box: 1, due: '2026-01-03', right: 1, wrong: 1 });
    expect(s2.xp).toBe(0);
  });
});
