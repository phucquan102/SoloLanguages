import { describe, expect, it } from 'vitest';
import {
  dueCount, dueWords, emptyProgress, learnedWords, pausedWords, progressReducer, sanitizeProgress, selectReviewIds, wordErrorKey, questionErrorKey,
} from '../src/index.ts';
import type { Progress, ProgressAction } from '../src/index.ts';

const quest = { id: 'm1', xp: 10, lessonIds: ['l1', 'l2'] };
const done = (lessonId: string, vocabIds: string[], at = '2026-01-01', wrongQuestionIds?: string[]): ProgressAction => ({
  type: 'lesson-completed', lessonId, quest, at, vocabIds, ...(wrongQuestionIds ? { wrongQuestionIds } : {}),
});

describe('learned pool', () => {
  it('learns words from a completed lesson: reviewing, box 1, due that day, no XP by itself', () => {
    const state = progressReducer(emptyProgress(), done('l1', ['a', 'b']));
    expect(Object.keys(state.vocab).sort()).toEqual(['a', 'b']);
    expect(state.vocab.a).toMatchObject({ state: 'reviewing', box: 1, due: '2026-01-01', learnedAt: '2026-01-01', right: 0, wrong: 0 });
    expect(state.xp).toBe(0);
  });
  it('replaying a lesson never resets a word and returns the same state', () => {
    let state = progressReducer(emptyProgress(), done('l1', ['a']));
    state = progressReducer(state, { type: 'review-answered', vocabId: 'a', correct: true, at: '2026-01-02' });
    expect(progressReducer(state, done('l1', ['a'], '2026-01-09'))).toBe(state);
  });
  it('orders newest learned first', () => {
    let state = progressReducer(emptyProgress(), done('l1', ['a', 'b']));
    state = progressReducer(state, done('l2', ['c'], '2026-01-02'));
    expect(learnedWords(state).map((w) => w.id)).toEqual(['c', 'b', 'a']);
  });
  it('ignores ids that do not exist in the content (known filter)', () => {
    const state = progressReducer(emptyProgress(), done('l1', ['a', 'gone']));
    expect(learnedWords(state, (id) => id !== 'gone').map((w) => w.id)).toEqual(['a']);
  });
});

describe('Đang ôn / Tạm bỏ ôn', () => {
  const learned = (): Progress => progressReducer(emptyProgress(), done('l1', ['a', 'b']));
  it('pauses and restores without duplicates or XP, keeping the box', () => {
    let state = progressReducer(learned(), { type: 'review-answered', vocabId: 'a', correct: true, at: '2026-01-01' });
    const box = state.vocab.a!.box;
    state = progressReducer(state, { type: 'vocab-state', vocabId: 'a', state: 'paused' });
    expect(pausedWords(state).map((w) => w.id)).toEqual(['a']);
    const again = progressReducer(state, { type: 'vocab-state', vocabId: 'a', state: 'paused' });
    expect(again).toBe(state);
    state = progressReducer(state, { type: 'vocab-state', vocabId: 'a', state: 'reviewing' });
    expect(Object.keys(state.vocab)).toHaveLength(2);
    expect(state.vocab.a!.box).toBe(box);
    expect(state.vocab.a!.state).toBe('reviewing');
    expect(state.xp).toBe(0);
  });
  it('does nothing for a word that is not learned', () => {
    const state = learned();
    expect(progressReducer(state, { type: 'vocab-state', vocabId: 'zzz', state: 'paused' })).toBe(state);
  });
  it('paused words are not due, not selected and ignore review answers', () => {
    let state = progressReducer(learned(), { type: 'vocab-state', vocabId: 'a', state: 'paused' });
    expect(dueWords(state, '2026-01-01').map((w) => w.id)).toEqual(['b']);
    expect(selectReviewIds(state, '2026-01-01', 10)).toEqual(['b']);
    expect(progressReducer(state, { type: 'review-answered', vocabId: 'a', correct: false, at: '2026-01-01' })).toBe(state);
  });
});

describe('review selection', () => {
  it('prioritises due words (most overdue first), then newest learned', () => {
    let state = progressReducer(emptyProgress(), done('l1', ['a', 'b', 'c', 'd'], '2026-01-01'));
    // a answered right today (-> box 2, due tomorrow); b wrong (box 1, due today); c, d untouched (due 01-01)
    state = progressReducer(state, { type: 'review-answered', vocabId: 'a', correct: true, at: '2026-01-05' });
    expect(dueCount(state, '2026-01-05')).toBe(3);
    expect(selectReviewIds(state, '2026-01-05', 3)).toEqual(['d', 'c', 'b']);
    expect(selectReviewIds(state, '2026-01-05', 4)).toEqual(['d', 'c', 'b', 'a']);
    expect(selectReviewIds(state, '2026-01-05', 2)).toHaveLength(2);
  });
  it('wrong answers record a word error and a later correct answer clears it', () => {
    let state = progressReducer(emptyProgress(), done('l1', ['a']));
    state = progressReducer(state, { type: 'review-answered', vocabId: 'a', correct: false, at: '2026-01-02' });
    expect(state.errors[wordErrorKey('a')]).toMatchObject({ kind: 'word', ref: 'a', count: 1, sources: ['review'] });
    state = progressReducer(state, { type: 'review-answered', vocabId: 'a', correct: true, at: '2026-01-02' });
    expect(state.errors[wordErrorKey('a')]).toBeUndefined();
  });
});

describe('error notebook', () => {
  it('records lesson and test misses grouped by question', () => {
    let state = progressReducer(emptyProgress(), done('l1', [], '2026-01-01', ['q1', 'q1', 'q2']));
    expect(Object.keys(state.errors).sort()).toEqual([questionErrorKey('q1'), questionErrorKey('q2')]);
    state = progressReducer(state, { type: 'test-submitted', testId: 't', correct: 1, total: 2, passed: false, wrongQuestionIds: ['q1'], at: '2026-01-02' });
    expect(state.errors[questionErrorKey('q1')]).toMatchObject({ count: 2, sources: ['lesson', 'test'], lastAt: '2026-01-02' });
    state = progressReducer(state, { type: 'error-dismiss', key: questionErrorKey('q1') });
    expect(state.errors[questionErrorKey('q1')]).toBeUndefined();
  });
});

describe('persistence tolerance', () => {
  it('loads data saved before vocab/errors existed with an empty pool', () => {
    const old = { version: 1, xp: 10, lessonsDone: { l1: 'd' }, quests: { m1: { at: 'd', xp: 10 } }, tests: {} };
    const loaded = sanitizeProgress(old)!;
    expect(loaded.vocab).toEqual({});
    expect(loaded.errors).toEqual({});
    expect(loaded.xp).toBe(10);
  });
  it('round-trips and drops malformed entries', () => {
    const state = progressReducer(emptyProgress(), done('l1', ['a']));
    expect(sanitizeProgress(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const dirty = sanitizeProgress({
      ...state, vocab: { a: { learnedAt: 'd', due: 'd', order: 1, box: 99, state: 'weird' }, bad: 5, worse: { learnedAt: 1 } },
      errors: { x: { kind: 'nope' }, 'q:ok': { kind: 'question', ref: 'ok', lastAt: 'd', count: 0, sources: ['lesson', 'zz'] } },
    })!;
    expect(dirty.vocab.a).toMatchObject({ box: 5, state: 'reviewing' });
    expect(Object.keys(dirty.vocab)).toEqual(['a']);
    expect(dirty.errors['q:ok']).toMatchObject({ count: 1, sources: ['lesson'] });
    expect(Object.keys(dirty.errors)).toEqual(['q:ok']);
  });
});

describe('collectErrors', () => {
  it('merges the notebook with legacy Daily Test misses, once per question, newest first', async () => {
    const { collectErrors } = await import('../src/index.ts');
    const legacy = {
      ...emptyProgress(),
      tests: { t: { attempts: 1, passed: false, bestCorrect: 0, bestTotal: 2, lastCorrect: 0, lastTotal: 2, xpAwarded: 0, wrongQuestionIds: ['q1', 'q2'], lastAt: '2026-01-01' } },
      errors: { 'q:q2': { kind: 'question' as const, ref: 'q2', count: 3, lastAt: '2026-01-05', sources: ['lesson' as const] } },
    };
    const list = collectErrors(legacy);
    expect(list.map((e) => e.ref)).toEqual(['q2', 'q1']);
    expect(list[0]!.count).toBe(3);
    expect(collectErrors(legacy, (e) => e.ref === 'q1').map((e) => e.ref)).toEqual(['q1']);
  });
});
