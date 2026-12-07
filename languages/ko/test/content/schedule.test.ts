import { describe, expect, it } from 'vitest';
import type { Lesson } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { authored } from '../../src/content/provenance.ts';
import {
  assertSchedule, buildDays, buildTests, mainQuests, placeAssessment, sideQuests, slotOf, testQuests, testSkill,
} from '../../src/content/schedule.ts';
import type { ScheduleContext, ScheduleRow } from '../../src/content/schedule.ts';

const meta = ({ declaration, item }: { declaration: string; item: string }) => authored('test', declaration, item);
const lesson = (slug: string, skill: string): Lesson => ({
  id: `ko:lesson:${slug}`, stageId: 'ko:stage:hangul', unitId: 'ko:unit:x', order: 1, skill, titles: { vi: slug, en: slug },
  blocks: [], questions: [], ...meta({ declaration: 'lessons', item: slug }),
}) as Lesson;

const lessons = [lesson('a', 'ko:hangul'), lesson('b', 'ko:pronunciation'), lesson('c', 'ko:pronunciation'), lesson('d', 'ko:hangul'), lesson('e', 'ko:hangul')];
const rows: ScheduleRow[] = [
  { day: 1, mainLessons: ['a', 'b', 'c'], test: { slug: 'x-day1', kind: 'daily', reviewVocabIds: [], warmUp: true },
    sideQuests: [{ slug: 'side-x', lessonSlugs: ['c'], titles: { vi: 'Phụ', en: 'Side' }, activity: 'Làm thử.' }] },
  { day: 2, mainLessons: ['d', 'e'], sideQuests: [], test: { slug: 'x-day2', kind: 'unit', reviewVocabIds: [], warmUp: false } },
];
const ctx: ScheduleContext = {
  stageId: 'ko:stage:hangul', unitId: 'ko:unit:x', lessons, rows, meta, checkpointTitles: { vi: 'Checkpoint', en: 'Checkpoint' },
};

describe('generic schedule helper', () => {
  it('accepts two or three lessons a day and generates a slot per position', () => {
    expect(() => assertSchedule(rows)).not.toThrow();
    expect([0, 1, 2].map(slotOf)).toEqual(['lesson-a', 'lesson-b', 'lesson-c']);
    expect(() => slotOf(3)).toThrow();
    expect(buildDays(ctx)[0]!.mainQuestIds).toEqual(['ko:quest:a', 'ko:quest:b', 'ko:quest:c']);
  });

  it('starts a later unit on its own first day: day numbers are per stage (H2 starts on day 4)', () => {
    const later = rows.map((row, index) => ({ ...row, day: 4 + index }));
    expect(() => assertSchedule(later, 4)).not.toThrow();
    expect(() => assertSchedule(later)).toThrow();
    expect(() => assertSchedule(rows, 4)).toThrow();
    expect(buildDays({ ...ctx, rows: later }).map(({ day }) => day)).toEqual([4, 5]);
  });

  it('rejects a day with one or four lessons, a repeated lesson and gaps in the day numbers', () => {
    expect(() => assertSchedule([{ ...rows[0]!, mainLessons: ['a'] }])).toThrow();
    expect(() => assertSchedule([{ ...rows[0]!, mainLessons: ['a', 'b', 'c', 'd'] }])).toThrow();
    expect(() => assertSchedule([rows[0]!, { ...rows[1]!, mainLessons: ['a', 'e'] }])).toThrow();
    expect(() => assertSchedule([{ ...rows[0]!, day: 2 }])).toThrow();
  });

  it('places a lesson-c test question in its third lesson and review questions in the unit', () => {
    const question = pack.assessments[0]!;
    expect(placeAssessment({ question, row: rows[0]!, category: 'lesson-c', unitId: 'ko:unit:x', meta }).group).toBe('ko:lesson:c');
    expect(placeAssessment({ question, row: rows[0]!, category: 'review', unitId: 'ko:unit:x', meta }).group).toBe('ko:unit:x');
    expect(() => placeAssessment({ question, row: rows[1]!, category: 'lesson-c', unitId: 'ko:unit:x', meta })).toThrow();
  });

  it('derives the test-quest skill from the day\'s lessons: majority, a tie going to the last lesson', () => {
    expect(testSkill(rows[0]!, lessons)).toBe('ko:pronunciation');
    expect(testSkill(rows[1]!, lessons)).toBe('ko:hangul');
    expect(testSkill({ ...rows[1]!, mainLessons: ['a', 'b'] }, lessons)).toBe('ko:pronunciation');
    expect(testQuests(ctx).map(({ skill }) => skill)).toEqual(['ko:pronunciation', 'ko:hangul']);
  });

  it('gives a three-lesson day shorter lessons so that it stays within 25-30 minutes', () => {
    const quests = mainQuests(ctx, Object.fromEntries(lessons.map(({ id }) => [id.replace('ko:lesson:', ''), { icon: 'x', reason: { vi: 'y' } }])));
    const day1 = quests.filter(({ id }) => ['a', 'b', 'c'].includes(id.replace('ko:quest:', '')));
    const test = testQuests(ctx)[0]!;
    expect([...day1, test].reduce((sum, quest) => sum + quest.minutes, 0)).toBeLessThanOrEqual(30);
    expect(quests.filter(({ id }) => ['d', 'e'].includes(id.replace('ko:quest:', ''))).map(({ minutes }) => minutes)).toEqual([10, 10]);
  });

  it('derives side-quest title and skill from the side lesson, and test groups from the table', () => {
    const [side] = sideQuests(ctx);
    expect(side!.titles).toEqual({ vi: 'Phụ', en: 'Side' });
    expect(side!.skill).toBe('ko:pronunciation');
    expect(side!.lessonIds).toEqual(['ko:lesson:c']);
    expect(buildTests(ctx, []).map(({ kind }) => kind)).toEqual(['daily', 'unit']);
    expect(testQuests(ctx)[1]!.titles).toEqual({ vi: 'Checkpoint', en: 'Checkpoint' });
    expect(buildDays(ctx)[0]!.sideQuestIds).toEqual(['ko:quest:side-x']);
  });
});

describe('vocab examples', () => {
  it('give each word of a paired example block its own example text and gloss', () => {
    const vocab = pack.vocab.find(({ id }) => id === 'ko:vocab:bada')!;
    expect(vocab.examples).toEqual([{ text: '바다', translations: { vi: 'biển' } }]);
    expect(pack.vocab.find(({ id }) => id === 'ko:vocab:abeoji')!.examples).toEqual([{ text: '아버지', translations: { vi: 'bố, cha' } }]);
  });
});
