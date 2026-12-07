import { describe, expect, it } from 'vitest';
import { buildCourseIndex, computeCourseState, computeGoalProgress, emptyProgress, progressReducer } from '../src/index.ts';
import { day, lesson, makePack, quest, stage, test } from './fixtures.ts';

/** Stages 0..2 of course c1; days only in stages 0 and 1 (stage 2 is not authored). Quests are 5 minutes each. */
function build() {
  const pack = makePack();
  const s = (n: number) => `x:stage:${n}`;
  return {
    ...pack,
    stages: [stage(s(1), 'c1', 0), stage(s(2), 'c1', 1), stage(s(3), 'c1', 2)],
    lessons: [lesson('la', s(1)), lesson('lb', s(2))],
    quests: [quest('a1', ['la'], 10, s(1)), quest('a2', ['la'], 10, s(1)), quest('b1', ['lb'], 10, s(2))],
    days: [day('da', 1, ['a1', 'a2'], [], 'ta', s(1)), day('db', 1, ['b1'], [], 'tb', s(2))],
    tests: [test('ta', ['a1']), test('tb', ['a1'])],
  };
}
const index = () => buildCourseIndex(build(), 'c1');

describe('computeGoalProgress', () => {
  it('flags an unauthored target and names the last authored stage', () => {
    const idx = index();
    const goal = computeGoalProgress(idx, computeCourseState(idx, emptyProgress()), 'x:stage:3', 30)!;
    expect(goal.targetAuthored).toBe(false);
    expect(goal.lastAuthoredStageId).toBe('x:stage:2');
    expect(goal.totalDays).toBe(2);
    expect(goal.remainingMinutes).toBe(5 + 5 + 5 + 5 + 5); // 3 quests + 2 tests
    expect(goal.estimatedDays).toBe(1);
  });

  it('counts only days up to the target stage', () => {
    const idx = index();
    const goal = computeGoalProgress(idx, computeCourseState(idx, emptyProgress()), 'x:stage:1', 10)!;
    expect(goal).toMatchObject({ targetAuthored: true, totalDays: 1, completedDays: 0, remainingMinutes: 15, estimatedDays: 2, lastAuthoredStageId: 'x:stage:1' });
  });

  it('is fully authored and shrinks as work is done', () => {
    const idx = index();
    let progress = emptyProgress();
    const now = '2026-01-01T00:00:00.000Z';
    for (const id of ['a1', 'a2']) progress = progressReducer(progress, { type: 'lesson-completed', lessonId: 'la', quest: { id, xp: 10, lessonIds: ['la'] }, at: now });
    const goal = computeGoalProgress(idx, computeCourseState(idx, progress), 'x:stage:2', 15)!;
    expect(goal.targetAuthored).toBe(true);
    expect(goal.remainingMinutes).toBe(5 + 5 + 5); // test ta + b1 + test tb
    expect(goal.estimatedDays).toBe(1);
  });

  it('falls back to the last stage for an unknown target and handles no stages', () => {
    const idx = index();
    expect(computeGoalProgress(idx, computeCourseState(idx, emptyProgress()), 'nope', 30)!.targetStageId).toBe('x:stage:3');
    const empty = buildCourseIndex({ ...build(), stages: [], days: [] }, 'c1');
    expect(computeGoalProgress(empty, computeCourseState(empty, emptyProgress()), 'x', 30)).toBeUndefined();
  });
});
