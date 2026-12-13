import type { CourseIndex } from './content.ts';
import type { CourseState, DayState } from './day.ts';
import { DAILY_TEST_MINUTES } from './rules.ts';

/** Scheduled goals in curriculum order. Older courses without release metadata use their schedule. */
export function goalStages(index: CourseIndex) {
  const scheduled = new Set(index.days.map((day) => day.stageId));
  return index.stages.filter((stage) => scheduled.has(stage.id) && (stage.availability === undefined || stage.availability === 'complete'));
}

export interface GoalProgress {
  readonly targetStageId: string;
  /** Authored days from the first stage up to and including the target stage. */
  readonly totalDays: number;
  readonly completedDays: number;
  /** Minutes of the main quests not done yet plus the Daily Tests not passed yet, over those days. */
  readonly remainingMinutes: number;
  /** Estimate only: ceil(remainingMinutes / minutesPerDay). */
  readonly estimatedDays: number;
  /** False when the target stage has no authored days yet. */
  readonly targetAuthored: boolean;
  /** Id of the last stage, at or before the target, that has authored days; undefined when none does. */
  readonly lastAuthoredStageId?: string;
}

const remainingMinutesOf = (state: DayState): number => {
  if (state.phase === 'complete') return 0;
  let minutes = 0;
  for (const entry of state.mainQuests) if (entry.status !== 'done') minutes += Number.isFinite(entry.quest.minutes) ? Math.max(0, entry.quest.minutes) : 0;
  if (state.test && state.test.status !== 'passed') minutes += DAILY_TEST_MINUTES;
  return minutes;
};

/**
 * Distance to a target stage, from the schedule and progress only. `targetStageId` that is not a stage of the course
 * falls back to the last stage. Returns undefined for a course without stages.
 */
export function computeGoalProgress(index: CourseIndex, course: CourseState, targetStageId: string, minutesPerDay: number): GoalProgress | undefined {
  const last = index.stages[index.stages.length - 1];
  if (!last) return undefined;
  const found = index.stages.findIndex((stage) => stage.id === targetStageId);
  const targetIndex = found < 0 ? index.stages.length - 1 : found;
  const inScope = new Set(index.stages.slice(0, targetIndex + 1).map((stage) => stage.id));
  const days = course.days.filter((state) => inScope.has(state.day.stageId));
  const withDays = new Set(days.map((state) => state.day.stageId));
  const lastAuthored = [...index.stages.slice(0, targetIndex + 1)].reverse().find((stage) => withDays.has(stage.id));
  const remainingMinutes = days.reduce((sum, state) => sum + remainingMinutesOf(state), 0);
  const perDay = Number.isFinite(minutesPerDay) && minutesPerDay > 0 ? minutesPerDay : 1;
  return {
    targetStageId: index.stages[targetIndex]!.id,
    totalDays: days.length,
    completedDays: days.filter((state) => state.phase === 'complete').length,
    remainingMinutes,
    estimatedDays: Math.ceil(remainingMinutes / perDay),
    targetAuthored: withDays.has(index.stages[targetIndex]!.id),
    ...(lastAuthored ? { lastAuthoredStageId: lastAuthored.id } : {}),
  };
}
