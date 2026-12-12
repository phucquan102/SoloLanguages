import { describe, expect, it } from 'vitest';
import { buildCourseIndex, computeCourseState, emptyProgress, progressReducer } from '@solo/core';
import pack from '../../src/content/index.ts';
import unit from '../../src/content/topik3/u1.ts';
import scheduling from '../../src/content/topik3/u2.ts';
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
    expect(learnedVocabulary).toEqual(topik3VocabManifest.filter(word => word.unitId === unit.unit.id).map(word => word.id));
    for (const item of topik3VocabManifest.filter(word => word.unitId === unit.unit.id)) {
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


describe('TOPIK II grade 3 scheduling unit', () => {
  const questions = new Map(scheduling.assessments.map(question => [question.id, question]));
  const assessment = (id: string) => questions.get(`ko:assessment:s3u2-${id}`)!;

  it('adds four consecutive days with fresh listening, reading and contextual writing', () => {
    expect(scheduling.lessons).toHaveLength(8);
    expect(scheduling.days.map(day => day.day)).toEqual([5, 6, 7, 8]);
    const study = [...unit.lessons, ...scheduling.lessons].flatMap(lesson => lesson.questions);
    const sources = new Set([...study, ...unit.assessments].flatMap(question =>
      [question.passage, question.stimulus?.text].filter(Boolean)));
    const words = topik3VocabManifest.filter(word => word.unitId === scheduling.unit.id);
    expect(scheduling.lessons.flatMap(lesson => lesson.vocabIds ?? [])).toEqual(words.map(word => word.id));
    for (const [index, test] of scheduling.tests.entries()) {
      const items = test.questionIds.map(id => questions.get(id)!);
      const checkpoint = index === 3;
      expect(items).toHaveLength(checkpoint ? 20 : 10);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength(checkpoint ? 4 : 3);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(checkpoint ? 6 : 3);
      expect(items.filter(item => item.kind === 'choice' && item.passage).length).toBeGreaterThanOrEqual(2);
      expect(items.filter(item => item.kind === 'choice').every(item => item.options.length === 4)).toBe(true);
      expect(items.every(item => !sources.has(item.passage) && !sources.has(item.stimulus?.text))).toBe(true);
      if (index > 1) for (const word of words) expect(test.reviewVocabIds).toContain(word.id);
    }
  });

  it('distinguishes the recipient of a request and rejects a changed reply deadline', () => {
    const request = assessment('day6-assessment-17');
    expect(gradeAnswer('수진 씨가 저한테 펜을 빌려 달라고 부탁했어요', request).correct).toBe(true);
    expect(gradeAnswer('수진 씨가 저한테 펜을 빌려 주라고 부탁했어요', request).correct).toBe(false);

    const deadline = assessment('day8-assessment-42');
    expect(deadline.passage).toContain('㉠');
    expect(gradeAnswer('월요일까지 회신해 주시기 바랍니다.', deadline).correct).toBe(true);
    expect(gradeAnswer('화요일까지 회신해 주시기 바랍니다.', deadline).correct).toBe(false);
    expect(gradeAnswer('월요일까지 전화해 주시기 바랍니다.', deadline).correct).toBe(false);
  });

  it('unlocks day 5 when the two lessons and checkpoint of day 4 are complete', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = unit.days.at(-1)!;
    const opening = scheduling.days[0]!;
    const at = '2026-12-12';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(opening.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(state => state.day.id === opening.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    const current = computeCourseState(index, progress).current;
    expect(current?.day.id).toBe(opening.id);
    expect(current?.mainQuests[0]?.status).toBe('available');
  });
});
