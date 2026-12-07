import type { Day, Lesson, LocalizedText, Question, Quest, Test } from '@solo/content-schema';
import { XP } from './unit-content.ts';
import type { authored } from './provenance.ts';

/**
 * Generic explicit unit schedule (guide A11): one row per day, and days, quests, tests and question groups are all
 * generated from the rows. A day has two or three main lessons (three only for the H2 D5 sound day), at most one test
 * and optional side quests. Nothing here names a unit, a lesson or a skill: units pass their own data in.
 */
export const SLOTS = ['lesson-a', 'lesson-b', 'lesson-c'] as const;
export type Slot = (typeof SLOTS)[number];
export type QuestionCategory = Slot | 'review';

export interface SideRow {
  readonly slug: string;
  /** Lessons the activity belongs to; the quest skill comes from the first one. */
  readonly lessonSlugs: readonly string[];
  readonly titles: LocalizedText;
  readonly activity: string;
}
export interface TestRow {
  readonly slug: string;
  /** `unit` is the checkpoint, which replaces the Daily Test in its own row. */
  readonly kind: 'daily' | 'unit';
  readonly reviewVocabIds: readonly string[];
  /** Day 1 of a unit has no earlier day, so its review questions are a warm-up on the same day. */
  readonly warmUp: boolean;
}
export interface ScheduleRow {
  readonly day: number;
  /** Ordered lesson slugs; two or three. The slot of a lesson is its position (`lesson-a`, `lesson-b`, `lesson-c`). */
  readonly mainLessons: readonly string[];
  readonly sideQuests: readonly SideRow[];
  readonly test: TestRow;
}

/** What a unit passes in to generate its quests, days and tests. */
export interface ScheduleContext {
  readonly stageId: string;
  readonly unitId: string;
  readonly lessons: readonly Lesson[];
  readonly rows: readonly ScheduleRow[];
  /** `{ declaration, item }` -> provenance and review fields of the unit's file. */
  readonly meta: (args: { declaration: string; item: string }) => ReturnType<typeof authored>;
  readonly checkpointTitles: LocalizedText;
}

const lessonSlugOf = (lesson: Lesson): string => lesson.id.replace(/^[a-z]+:lesson:/u, '');
const testQuestId = (row: ScheduleRow): string => `ko:quest:${row.test.slug}-test`;

export const slotOf = (position: number): Slot => {
  const slot = SLOTS[position];
  if (slot === undefined) throw new Error(`A day has at most ${SLOTS.length} main lessons (position ${position})`);
  return slot;
};

/**
 * Throws for a table that breaks the A11 shape: 2-3 lessons per day, consecutive days, each lesson on one day.
 * Day numbers are per stage, so a later unit starts at `firstDay` (H2 starts on day 4).
 */
export function assertSchedule(rows: readonly ScheduleRow[], firstDay = 1): void {
  const seen = new Set<string>();
  rows.forEach((row, index) => {
    if (row.day !== firstDay + index) throw new Error(`Schedule day ${row.day} is not consecutive (expected ${firstDay + index})`);
    if (row.mainLessons.length < 2 || row.mainLessons.length > SLOTS.length) {
      throw new Error(`Schedule day ${row.day} has ${row.mainLessons.length} main lessons; expected 2 or 3`);
    }
    for (const slug of row.mainLessons) {
      if (seen.has(slug)) throw new Error(`Lesson ${slug} is scheduled twice`);
      seen.add(slug);
    }
  });
}

/** Minutes of one main lesson: three-lesson days use shorter lessons so that a day stays within 25-30 minutes. */
export const lessonMinutes = (row: ScheduleRow): number => (row.mainLessons.length === 3 ? 8 : 10);
export const testMinutes = (row: ScheduleRow): number => (row.test.kind === 'unit' ? 10 : 6);

/** Skill of a day's test quest: the most common skill among its lessons; a tie goes to the last lesson of the day. */
export function testSkill(row: ScheduleRow, lessons: readonly Lesson[]): string {
  const skills = row.mainLessons.map((slug) => {
    const lesson = lessons.find((item) => lessonSlugOf(item) === slug);
    if (lesson === undefined) throw new Error(`Scheduled lesson ${slug} does not exist`);
    return lesson.skill;
  });
  const counts = new Map<string, number>();
  for (const skill of skills) counts.set(skill, (counts.get(skill) ?? 0) + 1);
  const best = Math.max(...counts.values());
  return [...skills].reverse().find((skill) => counts.get(skill) === best)!;
}

/** Category and group of a test question from the day it belongs to. */
export function placeAssessment(
  { question, row, category, unitId, meta }: {
    question: Question; row: ScheduleRow; category: QuestionCategory; unitId: string;
    meta: ScheduleContext["meta"];
  },
): Question {
  const key = question.id.replace('ko:question:', '');
  const position = category === 'review' ? -1 : SLOTS.indexOf(category);
  const lesson = position < 0 ? undefined : row.mainLessons[position];
  if (position >= 0 && lesson === undefined) throw new Error(`Day ${row.day} has no ${category}`);
  return {
    ...question, id: `ko:assessment:${key}`, category,
    group: lesson === undefined ? unitId : `ko:lesson:${lesson}`,
    ...meta({ declaration: 'assessments', item: key }),
  } satisfies Question;
}

export function mainQuests(ctx: ScheduleContext, lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>>): Quest[] {
  return ctx.lessons.map((lesson) => {
    const slug = lessonSlugOf(lesson);
    const row = ctx.rows.find((item) => item.mainLessons.includes(slug));
    if (row === undefined) throw new Error(`Lesson ${slug} is not scheduled`);
    return {
      id: `ko:quest:${slug}`, stageId: ctx.stageId, titles: lesson.titles!, skill: lesson.skill, minutes: lessonMinutes(row),
      xp: XP.main, lessonIds: [lesson.id], optional: false,
      extensions: { 'ko:icon': lessonMeta[slug]!.icon, 'ko:reason': lessonMeta[slug]!.reason },
      ...ctx.meta({ declaration: 'quests', item: lesson.id }),
    };
  });
}

export function testQuests(ctx: ScheduleContext): Quest[] {
  return ctx.rows.map((row) => {
    const { test } = row;
    const titles: LocalizedText = test.kind === 'unit' ? ctx.checkpointTitles
      : test.warmUp ? { vi: `Kiểm tra ngày ${row.day}: có phần khởi động`, en: `Day ${row.day} test with warm-up` }
        : { vi: `Kiểm tra ngày ${row.day}`, en: `Day ${row.day} test` };
    return {
      id: testQuestId(row), stageId: ctx.stageId, titles, skill: testSkill(row, ctx.lessons),
      minutes: testMinutes(row), xp: test.kind === 'unit' ? XP.unit : XP.daily, lessonIds: [], optional: false,
      extensions: { 'ko:test-policy': { testId: `ko:test:${test.slug}`,
        afterQuestIds: row.mainLessons.map((slug) => `ko:quest:${slug}`), repeatXp: XP.repeat, reward: 'first-pass-per-day' } },
      ...ctx.meta({ declaration: 'quests', item: test.slug }),
    };
  });
}

export function sideQuests(ctx: ScheduleContext): Quest[] {
  return ctx.rows.flatMap(({ sideQuests: rows }) => rows.map((side) => {
    const first = ctx.lessons.find((lesson) => lessonSlugOf(lesson) === side.lessonSlugs[0]);
    if (first === undefined) throw new Error(`Side quest ${side.slug} names an unknown lesson`);
    return {
      id: `ko:quest:${side.slug}`, stageId: ctx.stageId, titles: side.titles, skill: first.skill, minutes: 3, xp: XP.side,
      lessonIds: side.lessonSlugs.map((slug) => `ko:lesson:${slug}`), optional: true,
      extensions: { 'ko:activity': { vi: side.activity } }, ...ctx.meta({ declaration: 'quests', item: side.slug }),
    };
  }));
}

export function buildDays(ctx: ScheduleContext): Day[] {
  return ctx.rows.map((row) => ({
    id: `ko:day:${row.test.slug}`, stageId: ctx.stageId, unitId: ctx.unitId, day: row.day,
    mainQuestIds: row.mainLessons.map((slug) => `ko:quest:${slug}`),
    ...(row.sideQuests.length === 0 ? {} : { sideQuestIds: row.sideQuests.map((side) => `ko:quest:${side.slug}`) }),
    testId: `ko:test:${row.test.slug}`, ...ctx.meta({ declaration: 'days', item: row.test.slug }),
  }));
}

export function buildTests(ctx: ScheduleContext, assessments: readonly Question[]): Test[] {
  return ctx.rows.map(({ test }) => ({
    id: `ko:test:${test.slug}`, kind: test.kind, passRatio: 0.85,
    questionIds: assessments.filter((question) => question.id.startsWith(`ko:assessment:${test.slug}-`)).map(({ id }) => id),
    reviewVocabIds: [...test.reviewVocabIds], ...ctx.meta({ declaration: 'tests', item: test.slug }),
  }));
}
