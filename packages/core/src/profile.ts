/** The learner's local profile: who they are on this device and whether onboarding has been completed. */
export const PROFILE_VERSION = 1;

export const NAME_MIN = 2;
export const NAME_MAX = 24;

/** A course the learner picked; identifiers come from the language registry, never from this package. */
export interface ProfileCourse {
  readonly language: string;
  readonly course: string;
}

/** Study-time choices offered for a personal goal, in minutes per day. */
export const GOAL_MINUTES_OPTIONS: readonly number[] = [15, 25, 30, 45, 60];
export const DEFAULT_GOAL_MINUTES = 30;

/** Where a learner wants to get in a course. `targetStageId` is a stage id of that course. */
export interface CourseGoal {
  readonly targetStageId: string;
  readonly minutesPerDay: number;
}

/** Key of a course inside `Profile.goals`. */
export const goalKey = (course: ProfileCourse): string => `${course.language}/${course.course}`;

/**
 * The goal in force for a course: the saved one when its target is still a stage of the course, otherwise the last stage.
 * `stageIds` is the course's stages in order; returns undefined only for a course with no stages.
 */
export function resolveGoal(profile: Profile, course: ProfileCourse, stageIds: readonly string[]): CourseGoal | undefined {
  const last = stageIds[stageIds.length - 1];
  if (last === undefined) return undefined;
  const saved = profile.goals?.[goalKey(course)];
  const minutesPerDay = saved && GOAL_MINUTES_OPTIONS.includes(saved.minutesPerDay) ? saved.minutesPerDay : DEFAULT_GOAL_MINUTES;
  return { targetStageId: saved && stageIds.includes(saved.targetStageId) ? saved.targetStageId : last, minutesPerDay };
}

export interface Profile {
  readonly version: typeof PROFILE_VERSION;
  readonly displayName: string;
  /** True once the onboarding flow has been finished (or skipped by a returning learner). */
  readonly onboarded: boolean;
  /** Last course the learner opened; used to open the app on it. */
  readonly course?: ProfileCourse;
  /** Personal goals per course (see `goalKey`). Absent in profiles saved before goals existed. */
  readonly goals?: Readonly<Record<string, CourseGoal>>;
}

export const emptyProfile = (): Profile => ({ version: PROFILE_VERSION, displayName: '', onboarded: false });

/** Trims and collapses inner whitespace. */
export const normalizeDisplayName = (raw: string): string => raw.replace(/\s+/gu, ' ').trim();

export type NameCheck = 'ok' | 'too-short' | 'too-long';

/** Length is counted in characters (code points), so names typed with an input method are not penalised. */
export function checkDisplayName(raw: string): NameCheck {
  const length = [...normalizeDisplayName(raw)].length;
  return length < NAME_MIN ? 'too-short' : length > NAME_MAX ? 'too-long' : 'ok';
}

export type ProfileAction =
  | { readonly type: 'complete-onboarding'; readonly displayName: string; readonly course: ProfileCourse }
  | { readonly type: 'rename'; readonly displayName: string }
  | { readonly type: 'select-course'; readonly course: ProfileCourse }
  /** Shows onboarding again. Name and course are kept as defaults; progress is untouched. */
  | { readonly type: 'restart-onboarding' }
  | { readonly type: 'set-goal'; readonly course: ProfileCourse; readonly goal: CourseGoal };

const sameCourse = (a: ProfileCourse | undefined, b: ProfileCourse): boolean => a !== undefined && a.language === b.language && a.course === b.course;

/** Pure reducer; returns the same object when nothing changes. Invalid names are ignored. */
export function profileReducer(state: Profile, action: ProfileAction): Profile {
  switch (action.type) {
    case 'complete-onboarding': {
      if (checkDisplayName(action.displayName) !== 'ok') return state;
      return { ...state, displayName: normalizeDisplayName(action.displayName), onboarded: true, course: { ...action.course } };
    }
    case 'rename': {
      if (checkDisplayName(action.displayName) !== 'ok') return state;
      const displayName = normalizeDisplayName(action.displayName);
      return displayName === state.displayName ? state : { ...state, displayName };
    }
    case 'select-course':
      return sameCourse(state.course, action.course) ? state : { ...state, course: { ...action.course } };
    case 'restart-onboarding':
      return state.onboarded ? { ...state, onboarded: false } : state;
    case 'set-goal': {
      const { targetStageId, minutesPerDay } = action.goal;
      if (targetStageId === '' || !Number.isFinite(minutesPerDay) || minutesPerDay <= 0) return state;
      const key = goalKey(action.course);
      const old = state.goals?.[key];
      if (old && old.targetStageId === targetStageId && old.minutesPerDay === minutesPerDay) return state;
      return { ...state, goals: { ...state.goals, [key]: { targetStageId, minutesPerDay } } };
    }
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Rebuilds a Profile from untrusted JSON; undefined when it is not a profile of the current version. */
export function sanitizeProfile(value: unknown): Profile | undefined {
  if (!isRecord(value) || value.version !== PROFILE_VERSION) return undefined;
  if (typeof value.displayName !== 'string' || typeof value.onboarded !== 'boolean') return undefined;
  const displayName = normalizeDisplayName(value.displayName);
  const course = isRecord(value.course) && typeof value.course.language === 'string' && typeof value.course.course === 'string'
    ? { language: value.course.language, course: value.course.course }
    : undefined;
  // A profile marked onboarded must have a usable name; otherwise onboarding runs again.
  const onboarded = value.onboarded && checkDisplayName(displayName) === 'ok';
  const goals: Record<string, CourseGoal> = {};
  if (isRecord(value.goals)) {
    for (const [key, raw] of Object.entries(value.goals)) {
      if (!isRecord(raw) || typeof raw.targetStageId !== 'string' || raw.targetStageId === '') continue;
      if (typeof raw.minutesPerDay !== 'number' || !Number.isFinite(raw.minutesPerDay) || raw.minutesPerDay <= 0) continue;
      goals[key] = { targetStageId: raw.targetStageId, minutesPerDay: Math.round(raw.minutesPerDay) };
    }
  }
  return { version: PROFILE_VERSION, displayName, onboarded, ...(course ? { course } : {}), ...(Object.keys(goals).length > 0 ? { goals } : {}) };
}
