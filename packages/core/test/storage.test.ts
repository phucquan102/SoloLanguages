import { describe, expect, it } from 'vitest';
import {
  createMemoryStorage, createProgressStore, emptyProgress, emptyStreak, getLocalStorage, KEY_PREFIX, progressKey, progressReducer, STREAK_KEY,
} from '../src/index.ts';
import type { KeyValueStorage } from '../src/index.ts';

const scope = { language: 'xx', course: 'c/1' };

describe('progress store', () => {
  it('uses versioned, escaped keys', () => {
    expect(KEY_PREFIX).toBe('solo:v1');
    expect(progressKey(scope)).toBe('solo:v1:progress:xx:c%2F1');
    expect(STREAK_KEY).toBe('solo:v1:streak');
  });
  it('reports missing storage entries as empty progress', () => {
    expect(createProgressStore(createMemoryStorage()).loadProgress(scope)).toEqual({ value: emptyProgress(), status: 'missing' });
  });
  it('round-trips progress and streak per scope', () => {
    const store = createProgressStore(createMemoryStorage());
    const progress = progressReducer(emptyProgress(), { type: 'lesson-completed', lessonId: 'l', quest: { id: 'q', xp: 3, lessonIds: ['l'] }, at: 'd' });
    expect(store.saveProgress(scope, progress)).toBe(true);
    expect(store.loadProgress(scope)).toEqual({ value: progress, status: 'ok' });
    expect(store.loadProgress({ ...scope, course: 'other' }).status).toBe('missing');
    expect(store.saveStreak({ version: 1, lastDate: '2026-01-01', current: 2, best: 2 })).toBe(true);
    expect(store.loadStreak().value.current).toBe(2);
  });
  it.each(['{not json', 'null', '"text"', '{"v":1}', '{"v":1,"data":{"version":9}}', '{"v":1,"data":[]}'])('tolerates corrupt storage: %s', (raw) => {
    const store = createProgressStore(createMemoryStorage({ [progressKey(scope)]: raw, [STREAK_KEY]: raw }));
    expect(store.loadProgress(scope)).toEqual({ value: emptyProgress(), status: 'corrupt' });
    expect(store.loadStreak()).toEqual({ value: emptyStreak(), status: 'corrupt' });
  });
  it('survives a storage that throws', () => {
    const broken: KeyValueStorage = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('quota'); },
      removeItem: () => { throw new Error('denied'); },
    };
    const store = createProgressStore(broken);
    expect(store.loadProgress(scope).status).toBe('unavailable');
    expect(store.saveProgress(scope, emptyProgress())).toBe(false);
    expect(store.loadStreak().status).toBe('unavailable');
  });
  it('works without any storage', () => {
    const store = createProgressStore(undefined);
    expect(store.loadProgress(scope)).toEqual({ value: emptyProgress(), status: 'unavailable' });
    expect(store.saveStreak(emptyStreak())).toBe(false);
  });
  it('getLocalStorage returns undefined when no localStorage exists', () => {
    expect(getLocalStorage()).toBeUndefined();
  });
});
