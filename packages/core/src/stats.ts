import type { Stage } from '@solo/content-schema';
import type { CourseIndex } from './content.ts';
import type { CourseState, DayState } from './day.ts';
import { own } from './progress.ts';
import type { Progress } from './progress.ts';
import { DAILY_TEST_XP } from './rules.ts';

export interface SkillStat {
  readonly skill: string;
  readonly total: number;
  readonly done: number;
}

export interface UnitGroup {
  readonly unitId: string;
  readonly days: readonly DayState[];
}

export type StageStatus = 'done' | 'current' | 'bypassed' | 'locked';

export interface StageSummary {
  readonly stage: Stage;
  readonly status: StageStatus;
  readonly days: readonly DayState[];
  readonly units: readonly UnitGroup[];
  readonly completedDays: number;
}

export interface CourseStats {
  /** XP the learner holds. */
  readonly earnedXp: number;
  /** XP available in the whole course: every scheduled quest once, plus one Daily Test per day. */
  readonly totalXp: number;
  readonly totalDays: number;
  readonly completedDays: number;
  readonly totalQuests: number;
  readonly doneQuests: number;
  readonly testsPassed: number;
  readonly totalTests: number;
  /** Per skill, in order of first appearance in the schedule. */
  readonly skills: readonly SkillStat[];
  readonly stages: readonly StageSummary[];
  /** Index into `stages` of the stage that holds the current day; -1 for a course without stages. */
  readonly currentStageIndex: number;
}

/** Whole-number percent clamped to 0..100; 0 when there is nothing to measure. */
export const percentOf = (part: number, total: number): number => (total > 0 ? Math.max(0, Math.min(100, Math.round((part / total) * 100))) : 0);

/** Everything the overview, roadmap and progress pages need, derived from the schedule and the stored progress only. */
export function computeCourseStats(index: CourseIndex, progress: Progress, course: CourseState): CourseStats {
  const questIds = new Set<string>();
  const skills = new Map<string, { total: number; done: number }>();
  let totalXp = 0;
  let totalTests = 0;
  let testsPassed = 0;
  for (const state of course.days) {
    for (const entry of [...state.mainQuests, ...state.sideQuests]) {
      if (questIds.has(entry.questId)) continue;
      questIds.add(entry.questId);
      totalXp += Number.isFinite(entry.quest.xp) && entry.quest.xp > 0 ? Math.floor(entry.quest.xp) : 0;
      const stat = skills.get(entry.quest.skill) ?? { total: 0, done: 0 };
      stat.total += 1;
      if (own(progress.quests, entry.questId) !== undefined) stat.done += 1;
      skills.set(entry.quest.skill, stat);
    }
    if (state.test) {
      totalTests += 1;
      totalXp += DAILY_TEST_XP;
      if (state.test.status === 'passed') testsPassed += 1;
    }
  }
  const currentStageId = course.current?.day.stageId;
  const stages: StageSummary[] = index.stages.map((stage) => {
    const days = course.days.filter((state) => state.day.stageId === stage.id);
    const completedDays = days.filter((state) => state.phase === 'complete').length;
    const units: UnitGroup[] = [];
    for (const state of days) {
      const group = units.find((unit) => unit.unitId === state.day.unitId);
      if (group) (group.days as DayState[]).push(state);
      else units.push({ unitId: state.day.unitId, days: [state] });
    }
    const status: StageStatus = days.length > 0 && completedDays === days.length ? 'done' : stage.id === currentStageId ? 'current' : days.some(day=>day.bypassed)?'bypassed':'locked';
    return { stage, status, days, units, completedDays };
  });
  return {
    earnedXp: progress.xp,
    totalXp,
    totalDays: course.days.length,
    completedDays: course.completedDays,
    totalQuests: questIds.size,
    doneQuests: [...questIds].filter((id) => own(progress.quests, id) !== undefined).length,
    testsPassed,
    totalTests,
    skills: [...skills].map(([skill, stat]) => ({ skill, ...stat })),
    stages,
    currentStageIndex: stages.findIndex((summary) => summary.stage.id === currentStageId),
  };
}
