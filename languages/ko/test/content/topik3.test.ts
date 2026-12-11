import { describe, expect, it } from 'vitest';
import { buildCourseIndex, computeCourseState, emptyProgress, progressReducer } from '@solo/core';
import pack from '../../src/content/index.ts';
import unit from '../../src/content/topik3/u1.ts';
import { gradeAnswer } from '../../src/grading.ts';
import { topik3VocabManifest } from '../../src/content/manifest/topik3.ts';

describe('TOPIK II grade 3 entry unit', () => {
  const questions = new Map(unit.assessments.map(question => [question.id, question]));

  it('practices listening, reading and contextual writing on every day', () => {
    expect(unit.lessons).toHaveLength(8);
    expect(unit.days.map(day => day.day)).toEqual([1, 2, 3, 4]);
    expect(unit.tests.map(test => test.questionIds.length)).toEqual([10, 10, 10, 20]);
    expect(unit.tests.map(test => test.kind)).toEqual(['daily', 'daily', 'daily', 'unit']);

    const practiceSources = new Set(unit.lessons.flatMap(lesson => lesson.questions)
      .flatMap(question => [question.stimulus?.text, question.passage].filter(Boolean)));
    for (const [index, test] of unit.tests.entries()) {
      const items = test.questionIds.map(id => questions.get(id)!);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(index === 3 ? 6 : 3);
      expect(items.some(item => item.stimulus?.kind === 'audio')).toBe(true);
      expect(items.some(item => item.passage && item.kind === 'choice')).toBe(true);
      expect(items.some(item => item.kind === 'choice' && item.options.length === 4)).toBe(true);
      expect(items.every(item => !practiceSources.has(item.stimulus?.text) && !practiceSources.has(item.passage))).toBe(true);
    }

    const learnedVocabulary = unit.lessons.flatMap(lesson => lesson.vocabIds ?? []);
    expect(learnedVocabulary).toEqual(topik3VocabManifest.map(word => word.id));
    for (const item of topik3VocabManifest) {
      expect(pack.vocab.find(word => word.id === item.id)).toMatchObject({ stageId: 'ko:stage:topik3' });
      for (const test of unit.tests.slice(2)) expect(test.reviewVocabIds).toContain(item.id);
    }
  });

  it('accepts equivalent replies in contextual writing and rejects changing the request', () => {
    const item = unit.lessons.flatMap(lesson => lesson.questions).find(question =>
      question.id === 'ko:question:s3u1-write-reply-type-2')!;
    expect(item.passage).toContain('㉠');
    expect(gradeAnswer('참석할 수 있는 시간을 알려 주십시오.', item).correct).toBe(true);
    expect(gradeAnswer('참석 가능한 시간을 알려 주시기 바랍니다', item).correct).toBe(true);
    expect(gradeAnswer('장소를 알려 주십시오', item).correct).toBe(false);
  });

  it('opens directly after the existing grade 2 final without an extra calendar day', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = index.days.find(day => day.testId === 'ko:test:s2u16-day64')!;
    const opening = unit.days[0]!;
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(opening.id);
    const at = '2026-12-11';
    const starting = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    expect(computeCourseState(index, starting).days.find(state => state.day.id === opening.id)?.unlocked).toBe(false);
    const prepared = previous.mainQuestIds.reduce((progress, id) => {
      const quest = index.quests.get(id)!;
      return quest.lessonIds.reduce((run, lessonId) =>
        progressReducer(run, { type: 'lesson-completed', quest, lessonId, at }), progress);
    }, starting);
    const passed = progressReducer(prepared, {
      type: 'test-submitted', testId: previous.testId, correct: 70, total: 70, passed: true, wrongQuestionIds: [], at,
    });
    expect(computeCourseState(index, passed).current?.day.id).toBe(opening.id);
    const manual = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: opening.id, at });
    expect(computeCourseState(index, manual).current?.mainQuests[0]?.status).toBe('available');
  });
});
