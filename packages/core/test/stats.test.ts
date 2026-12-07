import { describe, expect, it } from 'vitest';
import { buildCourseIndex, computeCourseState, computeCourseStats, DAILY_TEST_XP, emptyProgress, percentOf, progressReducer } from '../src/index.ts';
import type { Progress } from '../src/index.ts';
import { makePack } from './fixtures.ts';

const index = buildCourseIndex(makePack(), 'c1');
const stats = (progress: Progress) => computeCourseStats(index, progress, computeCourseState(index, progress));
const finish = (p: Progress, questId: string): Progress => {
  const quest = index.quests.get(questId)!;
  return quest.lessonIds.reduce((acc, lessonId) => progressReducer(acc, {
    type: 'lesson-completed', lessonId, quest: { id: quest.id, xp: quest.xp, lessonIds: quest.lessonIds }, at: '2026-01-01',
  }), p);
};

describe('computeCourseStats', () => {
  it('counts the XP available in the schedule: every quest once plus one Daily Test per day', () => {
    const s = stats(emptyProgress());
    expect(s.totalXp).toBe(10 + 15 + 5 + 10 + DAILY_TEST_XP * 2);
    expect(s.earnedXp).toBe(0);
    expect(s.totalDays).toBe(2);
    expect(s.totalQuests).toBe(4);
    expect(s.totalTests).toBe(2);
    expect(s.completedDays).toBe(0);
  });
  it('follows progress per quest and per skill', () => {
    const s = stats(finish(finish(emptyProgress(), 'm1'), 's1'));
    expect(s.earnedXp).toBe(15);
    expect(s.doneQuests).toBe(2);
    expect(s.skills).toEqual([{ skill: 'vocabulary', total: 4, done: 2 }]);
  });
  it('summarizes stages, units and the current stage from the real schedule', () => {
    const s = stats(emptyProgress());
    expect(s.stages).toHaveLength(1);
    const [stage] = s.stages;
    expect(stage!.status).toBe('current');
    expect(stage!.days.map((d) => d.day.day)).toEqual([1, 2]);
    expect(stage!.units).toHaveLength(1);
    expect(stage!.units[0]!.days).toHaveLength(2);
    expect(s.currentStageIndex).toBe(0);
  });
  it('marks a finished stage as done', () => {
    let p = emptyProgress();
    for (const id of ['m1', 'm2', 'm3']) p = finish(p, id);
    for (const testId of ['t1', 't2']) p = progressReducer(p, { type: 'test-submitted', testId, correct: 4, total: 4, passed: true, wrongQuestionIds: [], at: '2026-01-01' });
    const s = stats(p);
    expect(s.stages[0]!.status).toBe('done');
    expect(s.completedDays).toBe(2);
    expect(s.testsPassed).toBe(2);
  });
  it('clamps percentages', () => {
    expect(percentOf(1, 0)).toBe(0);
    expect(percentOf(150, 100)).toBe(100);
    expect(percentOf(1, 3)).toBe(33);
  });
});
