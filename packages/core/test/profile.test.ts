import { describe, expect, it } from 'vitest';
import {
  checkDisplayName, createMemoryStorage, goalKey, resolveGoal, createProgressStore, emptyProfile, normalizeDisplayName, PROFILE_KEY, profileReducer, sanitizeProfile,
} from '../src/index.ts';

const course = { language: 'xx', course: 'c1' };

describe('display name', () => {
  it('normalizes whitespace and counts characters, not UTF-16 units', () => {
    expect(normalizeDisplayName('  An   Nguyễn ')).toBe('An Nguyễn');
    expect(checkDisplayName('a')).toBe('too-short');
    expect(checkDisplayName('  a  ')).toBe('too-short');
    expect(checkDisplayName('Mi')).toBe('ok');
    expect(checkDisplayName('😀😀')).toBe('ok');
    expect(checkDisplayName('x'.repeat(24))).toBe('ok');
    expect(checkDisplayName('x'.repeat(25))).toBe('too-long');
  });
});

describe('profile reducer', () => {
  it('starts not onboarded', () => {
    expect(emptyProfile()).toEqual({ version: 1, displayName: '', onboarded: false });
  });
  it('completes onboarding with a valid name and a course', () => {
    const next = profileReducer(emptyProfile(), { type: 'complete-onboarding', displayName: '  Minh  ', course });
    expect(next).toEqual({ version: 1, displayName: 'Minh', onboarded: true, course });
  });
  it('ignores an invalid name', () => {
    const start = emptyProfile();
    expect(profileReducer(start, { type: 'complete-onboarding', displayName: 'M', course })).toBe(start);
    expect(profileReducer(start, { type: 'rename', displayName: '' })).toBe(start);
  });
  it('renames, remembers the course and returns the same object when nothing changes', () => {
    const done = profileReducer(emptyProfile(), { type: 'complete-onboarding', displayName: 'Minh', course });
    expect(profileReducer(done, { type: 'rename', displayName: 'Minh' })).toBe(done);
    expect(profileReducer(done, { type: 'rename', displayName: 'Lan' }).displayName).toBe('Lan');
    expect(profileReducer(done, { type: 'select-course', course })).toBe(done);
    expect(profileReducer(done, { type: 'select-course', course: { language: 'yy', course: 'c2' } }).course).toEqual({ language: 'yy', course: 'c2' });
  });
  it('restarting onboarding keeps the name and course', () => {
    const done = profileReducer(emptyProfile(), { type: 'complete-onboarding', displayName: 'Minh', course });
    const again = profileReducer(done, { type: 'restart-onboarding' });
    expect(again).toEqual({ version: 1, displayName: 'Minh', onboarded: false, course });
    expect(profileReducer(again, { type: 'restart-onboarding' })).toBe(again);
  });
});

describe('profile storage', () => {
  it('round-trips through the store and reports missing / corrupt data', () => {
    const storage = createMemoryStorage();
    const store = createProgressStore(storage);
    expect(store.loadProfile().status).toBe('missing');
    const profile = profileReducer(emptyProfile(), { type: 'complete-onboarding', displayName: 'Minh', course });
    expect(store.saveProfile(profile)).toBe(true);
    expect(store.loadProfile()).toEqual({ value: profile, status: 'ok' });
    storage.setItem(PROFILE_KEY, '{nope');
    expect(store.loadProfile()).toEqual({ value: emptyProfile(), status: 'corrupt' });
  });
  it('sanitizes untrusted values', () => {
    expect(sanitizeProfile(null)).toBeUndefined();
    expect(sanitizeProfile({ version: 2, displayName: 'Minh', onboarded: true })).toBeUndefined();
    expect(sanitizeProfile({ version: 1, displayName: 3, onboarded: true })).toBeUndefined();
    // "onboarded" without a usable name falls back to running onboarding again.
    expect(sanitizeProfile({ version: 1, displayName: '', onboarded: true })).toEqual({ version: 1, displayName: '', onboarded: false });
    expect(sanitizeProfile({ version: 1, displayName: ' Minh ', onboarded: true, course: { language: 1 } })).toEqual({ version: 1, displayName: 'Minh', onboarded: true });
  });
});

describe('personal goal', () => {
  const stages = ['s1', 's2', 's3'];
  const done = profileReducer(emptyProfile(), { type: 'complete-onboarding', displayName: 'Minh', course });
  it('defaults to the last stage and 30 minutes', () => {
    expect(resolveGoal(done, course, stages)).toEqual({ targetStageId: 's3', minutesPerDay: 30 });
    expect(resolveGoal(done, course, [])).toBeUndefined();
  });
  it('sets a goal per course, is idempotent and ignores nonsense', () => {
    const next = profileReducer(done, { type: 'set-goal', course, goal: { targetStageId: 's2', minutesPerDay: 45 } });
    expect(next.goals).toEqual({ [goalKey(course)]: { targetStageId: 's2', minutesPerDay: 45 } });
    expect(resolveGoal(next, course, stages)).toEqual({ targetStageId: 's2', minutesPerDay: 45 });
    expect(resolveGoal(next, { language: 'yy', course: 'c2' }, stages)?.targetStageId).toBe('s3');
    expect(profileReducer(next, { type: 'set-goal', course, goal: { targetStageId: 's2', minutesPerDay: 45 } })).toBe(next);
    expect(profileReducer(next, { type: 'set-goal', course, goal: { targetStageId: 's2', minutesPerDay: 0 } })).toBe(next);
    expect(resolveGoal(next, course, ['s1'])?.targetStageId).toBe('s1'); // saved stage no longer exists
  });
  it('loads old profiles without goals and drops malformed goals', () => {
    const old = { version: 1, displayName: 'Minh', onboarded: true };
    expect(sanitizeProfile(old)).toEqual(old);
    const goals = { a: { targetStageId: 's2', minutesPerDay: 25 }, b: { targetStageId: 5, minutesPerDay: 25 }, c: { targetStageId: 's1', minutesPerDay: -1 }, d: 7 };
    expect(sanitizeProfile({ ...old, goals })?.goals).toEqual({ a: { targetStageId: 's2', minutesPerDay: 25 } });
    expect(sanitizeProfile({ ...old, goals: 'x' })).toEqual(old);
  });
});
