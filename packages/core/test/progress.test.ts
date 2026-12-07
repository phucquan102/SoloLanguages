import { describe, expect, it } from 'vitest';
import { emptyProgress, progressReducer, sanitizeProgress } from '../src/index.ts';
import type { Progress, ProgressAction } from '../src/index.ts';

const quest = { id: 'm1', xp: 10, lessonIds: ['l1', 'l2'] };
const done = (lessonId: string, at = '2026-01-01'): ProgressAction => ({ type: 'lesson-completed', lessonId, quest, at });
const submit = (over: Partial<Extract<ProgressAction, { type: 'test-submitted' }>> = {}): ProgressAction => ({
  type: 'test-submitted', testId: 't1', correct: 9, total: 10, passed: true, wrongQuestionIds: ['x'], at: '2026-01-02', ...over,
});

describe('progressReducer: quests and XP', () => {
  it('awards quest XP once, when the last lesson completes', () => {
    let state = progressReducer(emptyProgress(), done('l1'));
    expect(state.xp).toBe(0);
    expect(Object.keys(state.quests)).toEqual([]);
    state = progressReducer(state, done('l2'));
    expect(state.xp).toBe(10);
    expect(state.quests.m1).toEqual({ at: '2026-01-01', xp: 10 });
  });
  it('gives no XP for replays and returns the same state', () => {
    const state = progressReducer(progressReducer(emptyProgress(), done('l1')), done('l2'));
    expect(progressReducer(state, done('l2'))).toBe(state);
    expect(progressReducer(state, done('l1'))).toBe(state);
  });
  it('keeps partial progress of an unfinished quest', () => {
    const state = progressReducer(emptyProgress(), done('l1'));
    expect(state.lessonsDone).toEqual({ l1: '2026-01-01' });
  });
  it('is not fooled by a quest without lessons or non-finite XP', () => {
    const empty = progressReducer(emptyProgress(), { type: 'lesson-completed', lessonId: 'x', quest: { id: 'e', xp: 5, lessonIds: [] }, at: 'd' });
    expect(empty.quests.e).toBeUndefined();
    const nan = progressReducer(emptyProgress(), { type: 'lesson-completed', lessonId: 'x', quest: { id: 'n', xp: Number.NaN, lessonIds: ['x'] }, at: 'd' });
    expect(nan.xp).toBe(0);
  });
  it('handles hostile ids as plain keys', () => {
    const state = progressReducer(emptyProgress(), { type: 'lesson-completed', lessonId: '__proto__', quest: { id: '__proto__', xp: 4, lessonIds: ['__proto__'] }, at: 'd' });
    expect(state.xp).toBe(4);
    expect(({} as Record<string, unknown>).xp).toBeUndefined();
  });
  it('does not mutate the previous state', () => {
    const before = emptyProgress();
    const frozen = Object.freeze({ ...before, lessonsDone: Object.freeze({}), quests: Object.freeze({}) }) as Progress;
    expect(() => progressReducer(frozen, done('l1'))).not.toThrow();
  });
});

describe('progressReducer: daily test', () => {
  it('pays the first pass once and nothing for retakes', () => {
    let state = progressReducer(emptyProgress(), submit());
    expect(state.xp).toBe(20);
    state = progressReducer(state, submit({ correct: 10 }));
    expect(state.xp).toBe(20);
    expect(state.tests.t1).toMatchObject({ attempts: 2, passed: true, xpAwarded: 20, bestCorrect: 10 });
  });
  it('pays nothing for a failed attempt, then pays on the first pass', () => {
    let state = progressReducer(emptyProgress(), submit({ correct: 5, passed: false }));
    expect(state.xp).toBe(0);
    expect(state.tests.t1).toMatchObject({ passed: false, attempts: 1, wrongQuestionIds: ['x'] });
    state = progressReducer(state, submit());
    expect(state.xp).toBe(20);
  });
  it('keeps passed sticky after a failed retake and keeps the best score', () => {
    let state = progressReducer(emptyProgress(), submit({ correct: 9 }));
    state = progressReducer(state, submit({ correct: 3, passed: false }));
    expect(state.tests.t1).toMatchObject({ passed: true, bestCorrect: 9, lastCorrect: 3, attempts: 2 });
    expect(state.xp).toBe(20);
  });
  it('honours a custom first-pass XP', () => {
    expect(progressReducer(emptyProgress(), submit({ firstPassXp: 7 })).xp).toBe(7);
  });
  it('reset empties everything', () => {
    expect(progressReducer(progressReducer(emptyProgress(), submit()), { type: 'reset' })).toEqual(emptyProgress());
  });
});

describe('sanitizeProgress', () => {
  it('round-trips valid progress', () => {
    const state = progressReducer(progressReducer(progressReducer(emptyProgress(), done('l1')), done('l2')), submit());
    expect(sanitizeProgress(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
  it('rejects non-objects, wrong versions and missing versions', () => {
    for (const bad of [undefined, null, 5, 'x', [], {}, { version: 2 }]) expect(sanitizeProgress(bad)).toBeUndefined();
  });
  it('drops malformed entries and recomputes XP from the history', () => {
    const result = sanitizeProgress({
      version: 1, xp: 99999,
      lessonsDone: { a: '2026-01-01', b: 5 },
      quests: { good: { at: 'd', xp: 10 }, bad: { at: 'd', xp: -1 }, worse: 'x' },
      tests: { t: { attempts: 'many' } },
    })!;
    expect(result.lessonsDone).toEqual({ a: '2026-01-01' });
    expect(Object.keys(result.quests)).toEqual(['good']);
    expect(result.tests).toEqual({});
    expect(result.xp).toBe(10);
  });
});
