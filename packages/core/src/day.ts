import type { Day, Quest, Test } from '@solo/content-schema';
import type { CourseIndex } from './content.ts';
import { own } from './progress.ts';
import type { Progress, TestRecord } from './progress.ts';

export type TaskStatus = 'done' | 'available' | 'locked';

export interface QuestEntry {
  readonly questId: string;
  readonly quest: Quest;
  readonly status: TaskStatus;
  /** Main quests only: the earlier quest that must be finished first. */
  readonly blockedBy?: string;
}

export type TestStatus = 'locked' | 'available' | 'failed' | 'passed';

export interface TestEntry {
  readonly testId: string;
  readonly test: Test;
  readonly status: TestStatus;
  readonly record?: TestRecord;
}

/** The four post-test states of the product notes, plus a day that is not open yet. */
export type DayPhase = 'locked' | 'main-incomplete' | 'ready-for-test' | 'test-failed' | 'complete';

/** Locale-free reason codes; the app turns them into text. */
export type NextReason = 'main-first' | 'main-next' | 'test-ready' | 'test-retry' | 'day-done' | 'day-locked' | 'course-done';

export type NextTask =
  | { readonly kind: 'quest'; readonly questId: string; readonly reason: 'main-first' | 'main-next' }
  | { readonly kind: 'daily-test'; readonly testId: string; readonly reason: 'test-ready' | 'test-retry' }
  | { readonly kind: 'next-day'; readonly dayId: string; readonly reason: 'day-done' }
  | { readonly kind: 'previous-day'; readonly dayId: string; readonly reason: 'day-locked' }
  | { readonly kind: 'none'; readonly reason: 'course-done' };

export interface DayState {
  /** Before the chosen starting point; remains available for practice and earns nothing until actually completed. */
  readonly bypassed?: boolean;
  readonly day: Day;
  readonly position: number;
  readonly unlocked: boolean;
  readonly phase: DayPhase;
  readonly mainQuests: readonly QuestEntry[];
  readonly sideQuests: readonly QuestEntry[];
  readonly test?: TestEntry;
  /** Side quests not finished yet (optional extra practice). */
  readonly optionalLeft: readonly string[];
  readonly next: NextTask;
}

export interface DayContext {
  readonly quests: ReadonlyMap<string, Quest>;
  readonly tests: ReadonlyMap<string, Test>;
}

function entries(ids: readonly string[], ctx: DayContext, progress: Progress): { questId: string; quest: Quest; done: boolean }[] {
  const out: { questId: string; quest: Quest; done: boolean }[] = [];
  for (const questId of ids) {
    const quest = ctx.quests.get(questId);
    if (quest) out.push({ questId, quest, done: own(progress.quests, questId) !== undefined });
  }
  return out;
}

/**
 * State machine of one day. Main quests are strict: each unlocks only after the previous one is done.
 * Side quests are free once the day is open. The Daily Test opens after every main quest.
 * A day is complete when its test is passed (a day whose test cannot be resolved completes with its main quests).
 */
export function computeDayState(day: Day, position: number, ctx: DayContext, progress: Progress, unlocked: boolean, previousDayId?: string): DayState {
  const main = entries(day.mainQuestIds, ctx, progress);
  const side = entries(day.sideQuestIds ?? [], ctx, progress);
  const firstOpen = main.findIndex((entry) => !entry.done);
  const mainDone = firstOpen === -1;

  const mainQuests: QuestEntry[] = main.map((entry, i) => {
    if (entry.done) return { questId: entry.questId, quest: entry.quest, status: 'done' };
    if (unlocked && i === firstOpen) return { questId: entry.questId, quest: entry.quest, status: 'available' };
    const before = main[i - 1];
    return { questId: entry.questId, quest: entry.quest, status: 'locked', ...(before ? { blockedBy: before.questId } : {}) };
  });
  const sideQuests: QuestEntry[] = side.map((entry) => ({
    questId: entry.questId, quest: entry.quest, status: entry.done ? 'done' : unlocked ? 'available' : 'locked',
  }));
  const optionalLeft = side.filter((entry) => !entry.done).map((entry) => entry.questId);

  const test = ctx.tests.get(day.testId);
  const record = own(progress.tests, day.testId);
  let testEntry: TestEntry | undefined;
  if (test) {
    const status: TestStatus = record?.passed ? 'passed' : !unlocked || !mainDone ? 'locked' : record ? 'failed' : 'available';
    testEntry = { testId: day.testId, test, status, ...(record ? { record } : {}) };
  }

  const testPassed = testEntry === undefined ? mainDone : testEntry.status === 'passed';
  let phase: DayPhase;
  let next: NextTask;
  if (!unlocked) {
    phase = 'locked';
    next = previousDayId !== undefined ? { kind: 'previous-day', dayId: previousDayId, reason: 'day-locked' } : { kind: 'none', reason: 'course-done' };
  } else if (!mainDone) {
    phase = 'main-incomplete';
    next = { kind: 'quest', questId: main[firstOpen]!.questId, reason: firstOpen === 0 ? 'main-first' : 'main-next' };
  } else if (testPassed) {
    phase = 'complete';
    next = { kind: 'none', reason: 'course-done' }; // replaced by computeCourseState when a next day exists
  } else if (record) {
    phase = 'test-failed';
    next = { kind: 'daily-test', testId: day.testId, reason: 'test-retry' };
  } else {
    phase = 'ready-for-test';
    next = { kind: 'daily-test', testId: day.testId, reason: 'test-ready' };
  }
  return { day, position, unlocked, phase, mainQuests, sideQuests, ...(testEntry ? { test: testEntry } : {}), optionalLeft, next };
}

export interface CourseState {
  readonly days: readonly DayState[];
  /** First day that is not complete; the last day when everything is done. */
  readonly currentIndex: number;
  readonly current: DayState | undefined;
  readonly completedDays: number;
  readonly complete: boolean;
}

/** Days open strictly in order: day N is open once every earlier day is complete. */
export function computeCourseState(index: CourseIndex, progress: Progress): CourseState {
  const ctx: DayContext = { quests: index.quests, tests: index.tests };
  const days: DayState[] = [];
  const start=Math.max(0,index.days.findIndex(day=>day.id===progress.startingPoint?.dayId));
  let unlocked = true;
  index.days.forEach((day, position) => {
    if(position===start)unlocked=true;
    const previous = index.days[position - 1];
    let state = computeDayState(day, position, ctx, progress, position<start?true:unlocked, previous?.id);
    if(position<start&&state.phase!=='complete')state={...state,bypassed:true};
    const nextDay = index.days[position + 1];
    if (state.phase === 'complete' && nextDay) state = { ...state, next: { kind: 'next-day', dayId: nextDay.id, reason: 'day-done' } };
    days.push(state);
    if(position>=start)unlocked = unlocked && state.phase === 'complete';
  });
  const firstOpen = days.findIndex((state,i) => i>=start&&state.phase !== 'complete');
  const complete = days.length > 0 && firstOpen === -1;
  const currentIndex = complete ? days.length - 1 : Math.max(firstOpen, 0);
  return { days, currentIndex, current: days[currentIndex], completedDays: days.filter((s) => s.phase === 'complete').length, complete };
}

export interface QuestAccess {
  readonly dayId: string;
  readonly status: TaskStatus;
  readonly side: boolean;
}

/** Where a quest sits and whether the learner may start it now (guards direct URLs). */
export function findQuestAccess(course: CourseState, questId: string): QuestAccess | undefined {
  for (const state of course.days) {
    const main = state.mainQuests.find((entry) => entry.questId === questId);
    if (main) return { dayId: state.day.id, status: main.status, side: false };
    const side = state.sideQuests.find((entry) => entry.questId === questId);
    if (side) return { dayId: state.day.id, status: side.status, side: true };
  }
  return undefined;
}

/** The Daily Test of a day and whether it may be started (open after all main quests; retakes allowed). */
export function findTestAccess(course: CourseState, testId: string): { dayId: string; open: boolean } | undefined {
  for (const state of course.days) {
    if (state.test?.testId === testId) return { dayId: state.day.id, open: state.test.status !== 'locked' };
  }
  return undefined;
}
