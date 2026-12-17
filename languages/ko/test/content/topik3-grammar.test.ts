import { describe, expect, it } from 'vitest';
import pack from '../../src/content/index.ts';
import { grammarEntries } from '../../src/content/topik3/grammar-practice.ts';
import { laterVariantGrammar, remainingLessonGrammar, variantGrammar } from '../../src/content/topik3/grammar-followup.ts';

describe('TOPIK II grade 3 grammar practice', () => {
  it('assigns each grammar group a taught example, a new exercise and a separate later review', () => {
    const lessons = new Map(pack.lessons.map(lesson => [lesson.id, lesson]));
    const days = new Map<number | string, number>();
    const quests = new Map(pack.quests.map(quest => [quest.id, quest]));
    for (const day of pack.days ?? []) {
      if (day.stageId !== 'ko:stage:topik3') continue;
      for (const questId of day.mainQuestIds) {
        for (const lessonId of quests.get(questId)?.lessonIds ?? []) days.set(lessonId, day.day);
      }
    }
    expect(new Set(grammarEntries.map(({ note }) => note[0])).size).toBe(grammarEntries.length);
    for (const { teach, revisit, note: [form, , example, , exercise, review] } of grammarEntries) {
      expect(days.has(teach), form).toBe(true);
      expect(days.get(revisit), form).toBeGreaterThan(days.get(teach)!);
      const original = lessons.get(teach)?.guide?.grammar?.apply.find(row => row.form === form);
      const followup = lessons.get(revisit)?.guide?.grammar?.review.find(row => row.form === form);
      expect(original?.example?.text, form).toBe(example);
      expect(original?.rule?.vi, form).toBeTruthy();
      expect(original?.answer.vi, form).toBe(exercise[1]);
      expect(followup?.answer.vi, form).toBe(review[1]);
      expect(exercise[0], form).not.toEqual(review[0]);
      expect(followup?.rule, form).toBeUndefined();
    }
  });

  it('adds application to the previously indirect lessons and exposes practice or review in every grade 3 lesson', () => {
    const lessons = pack.lessons.filter(lesson => lesson.stageId === 'ko:stage:topik3');
    const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
    expect(new Set(remainingLessonGrammar.map(([teach]) => teach)).size).toBe(28);
    const variantDrafts = [...variantGrammar, ...laterVariantGrammar];
    expect(new Set(variantDrafts.map(([, , [form]]) => form)).size).toBe(variantDrafts.length);
    expect(lessons).toHaveLength(96);
    for (const lesson of lessons) {
      const grammar = lesson.guide?.grammar;
      expect((grammar?.apply.length ?? 0) + (grammar?.review.length ?? 0), lesson.id).toBeGreaterThan(0);
    }
    for (const [teach, revisit, [form, , , , [application], [review]]] of [...remainingLessonGrammar, ...variantDrafts]) {
      expect(byId.get(`ko:lesson:s3u${teach}`)?.guide?.grammar?.apply.find(item => item.form === form)?.prompt.vi, teach).toBe(application);
      expect(byId.get(`ko:lesson:s3u${revisit}`)?.guide?.grammar?.review.find(item => item.form === form)?.prompt.vi, revisit).toBe(review);
    }
  });
});
