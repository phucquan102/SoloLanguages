import { describe, expect, it } from 'vitest';
import { buildCourseIndex, computeCourseState, emptyProgress, findQuestAccess, findTestAccess, progressReducer } from '../src/index.ts';
import type { CourseState, Progress } from '../src/index.ts';
import { makePack } from './fixtures.ts';

const index = buildCourseIndex(makePack(), 'c1');
const state = (progress: Progress): CourseState => computeCourseState(index, progress);

const finishQuest = (p: Progress, questId: string): Progress => {
  const quest = index.quests.get(questId)!;
  return quest.lessonIds.reduce((acc, lessonId) => progressReducer(acc, {
    type: 'lesson-completed', lessonId, quest: { id: quest.id, xp: quest.xp, lessonIds: quest.lessonIds }, at: '2026-01-01',
  }), p);
};
const takeTest = (p: Progress, testId: string, correct: number, total: number, passed: boolean): Progress =>
  progressReducer(p, { type: 'test-submitted', testId, correct, total, passed, wrongQuestionIds: [], at: '2026-01-01' });

describe('day state machine', () => {
  it('opens only the first main quest; the rest are locked behind the previous one', () => {
    const day = state(emptyProgress()).current!;
    expect(day.phase).toBe('main-incomplete');
    expect(day.mainQuests.map((q) => [q.questId, q.status])).toEqual([['m1', 'available'], ['m2', 'locked']]);
    expect(day.mainQuests[1]!.blockedBy).toBe('m1');
    expect(day.next).toEqual({ kind: 'quest', questId: 'm1', reason: 'main-first' });
  });
  it('unlocks the next main quest after the previous is done', () => {
    const day = state(finishQuest(emptyProgress(), 'm1')).current!;
    expect(day.mainQuests.map((q) => q.status)).toEqual(['done', 'available']);
    expect(day.next).toEqual({ kind: 'quest', questId: 'm2', reason: 'main-next' });
    expect(day.test?.status).toBe('locked');
  });
  it('lets side quests be done in any order, even before the main quests', () => {
    const before = state(emptyProgress()).current!;
    expect(before.sideQuests[0]!.status).toBe('available');
    const after = state(finishQuest(emptyProgress(), 's1')).current!;
    expect(after.sideQuests[0]!.status).toBe('done');
    expect(after.mainQuests[0]!.status).toBe('available');
    expect(after.phase).toBe('main-incomplete');
    expect(after.optionalLeft).toEqual([]);
  });
  it('opens the Daily Test only after all main quests (side quests do not count)', () => {
    let p = finishQuest(emptyProgress(), 's1');
    p = finishQuest(p, 'm1');
    expect(state(p).current!.test?.status).toBe('locked');
    p = finishQuest(p, 'm2');
    const day = state(p).current!;
    expect(day.phase).toBe('ready-for-test');
    expect(day.test?.status).toBe('available');
    expect(day.next).toEqual({ kind: 'daily-test', testId: 't1', reason: 'test-ready' });
  });
  it('state 3: failed test keeps the day incomplete and asks for a retry', () => {
    const p = takeTest(finishQuest(finishQuest(emptyProgress(), 'm1'), 'm2'), 't1', 2, 4, false);
    const course = state(p);
    expect(course.current!.phase).toBe('test-failed');
    expect(course.current!.test?.status).toBe('failed');
    expect(course.current!.next).toEqual({ kind: 'daily-test', testId: 't1', reason: 'test-retry' });
    expect(course.days[1]!.unlocked).toBe(false);
  });
  it('state 4: passing completes the day, unlocks the next day and points to it', () => {
    const p = takeTest(finishQuest(finishQuest(emptyProgress(), 'm1'), 'm2'), 't1', 4, 4, true);
    const course = state(p);
    expect(course.days[0]!.phase).toBe('complete');
    expect(course.days[0]!.next).toEqual({ kind: 'next-day', dayId: 'd2', reason: 'day-done' });
    expect(course.days[1]!.unlocked).toBe(true);
    expect(course.currentIndex).toBe(1);
    expect(course.completedDays).toBe(1);
  });
  it('keeps a later day locked, with a pointer back, until the previous day is complete', () => {
    const day2 = state(emptyProgress()).days[1]!;
    expect(day2.phase).toBe('locked');
    expect(day2.mainQuests[0]!.status).toBe('locked');
    expect(day2.next).toEqual({ kind: 'previous-day', dayId: 'd1', reason: 'day-locked' });
  });
  it('finishes the course and stays on the last day', () => {
    let p = takeTest(finishQuest(finishQuest(emptyProgress(), 'm1'), 'm2'), 't1', 4, 4, true);
    p = takeTest(finishQuest(p, 'm3'), 't2', 1, 1, true);
    const course = state(p);
    expect(course.complete).toBe(true);
    expect(course.current!.day.id).toBe('d2');
    expect(course.current!.next).toEqual({ kind: 'none', reason: 'course-done' });
  });
  it('a retake after passing stays complete', () => {
    let p = takeTest(finishQuest(finishQuest(emptyProgress(), 'm1'), 'm2'), 't1', 4, 4, true);
    p = takeTest(p, 't1', 0, 4, false);
    expect(state(p).days[0]!.phase).toBe('complete');
  });
  it('tolerates unknown quest and test ids', () => {
    const broken = { ...index, quests: new Map([...index.quests].filter(([id]) => id !== 'm1')), tests: new Map() };
    const day = computeCourseState(broken, emptyProgress()).days[0]!;
    expect(day.mainQuests.map((q) => q.questId)).toEqual(['m2']);
    expect(day.test).toBeUndefined();
    const done = computeCourseState(broken, finishQuest(emptyProgress(), 'm2')).days[0]!;
    expect(done.phase).toBe('complete');
  });
  it('handles a course without days', () => {
    const course = computeCourseState({ ...index, days: [] }, emptyProgress());
    expect(course).toMatchObject({ current: undefined, complete: false, completedDays: 0 });
  });
});

describe('access guards', () => {
  it('reports quest status for direct links', () => {
    const course = state(emptyProgress());
    expect(findQuestAccess(course, 'm1')).toEqual({ dayId: 'd1', status: 'available', side: false });
    expect(findQuestAccess(course, 'm2')?.status).toBe('locked');
    expect(findQuestAccess(course, 's1')).toEqual({ dayId: 'd1', status: 'available', side: true });
    expect(findQuestAccess(course, 'm3')?.status).toBe('locked');
    expect(findQuestAccess(course, 'nope')).toBeUndefined();
  });
  it('reports test access', () => {
    expect(findTestAccess(state(emptyProgress()), 't1')).toEqual({ dayId: 'd1', open: false });
    const ready = state(finishQuest(finishQuest(emptyProgress(), 'm1'), 'm2'));
    expect(findTestAccess(ready, 't1')?.open).toBe(true);
    expect(findTestAccess(ready, 'zzz')).toBeUndefined();
  });
});
