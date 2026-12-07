import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createProgressStore, emptyProgress, progressReducer, sanitizeProgress } from '../src/index.ts';

const scope = { language: 'xx', course: 'starter' };
const learned = () => progressReducer(emptyProgress(), { type: 'lesson-completed', lessonId: 'lesson1', quest: { id: 'quest1', xp: 10, lessonIds: ['lesson1'] }, at: '2026-11-27', vocabIds: ['word1'] });

describe('self-reported writing practice', () => {
  it('records activity for a learned word without changing XP, SRS or mastery', () => {
    const initial = learned();
    const first = progressReducer(initial, { type: 'writing-practised', vocabId: 'word1', at: '2026-11-27' });
    const second = progressReducer(first, { type: 'writing-practised', vocabId: 'word1', at: '2026-11-28' });
    expect(second.writing?.word1).toEqual({ attempts: 2, lastAt: '2026-11-28' });
    expect(second.xp).toBe(initial.xp);
    expect(second.vocab).toBe(initial.vocab);
    expect(second.quests).toBe(initial.quests);
    expect(progressReducer(initial, { type: 'writing-practised', vocabId: 'unknown', at: '2026-11-27' })).toBe(initial);
  });
  it('round-trips through persisted state and keeps courses isolated', () => {
    const store = createProgressStore(createMemoryStorage());
    const state = progressReducer(learned(), { type: 'writing-practised', vocabId: 'word1', at: '2026-11-27' });
    expect(store.saveProgress(scope, state)).toBe(true);
    expect(store.loadProgress(scope).value.writing).toEqual(state.writing);
    expect(store.loadProgress({ ...scope, course: 'other' }).value.writing).toBeUndefined();
    expect(progressReducer(state, { type: 'reset' }).writing).toBeUndefined();
  });
  it('loads older progress and drops malformed/unknown writing records', () => {
    expect(sanitizeProgress(learned())?.writing).toBeUndefined();
    const state = sanitizeProgress({ ...learned(), writing: { word1: { attempts: -1, lastAt: '2026-11-27' }, unknown: { attempts: 4, lastAt: '2026-11-27' } } });
    expect(state?.writing).toEqual({});
  });
});
