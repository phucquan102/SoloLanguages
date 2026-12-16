import { describe, expect, it } from 'vitest';
import { buildCourseIndex, computeCourseState, emptyProgress, progressReducer, resolveText, scoreTest } from '@solo/core';
import pack from '../../src/content/index.ts';
import unit from '../../src/content/topik3/u1.ts';
import scheduling from '../../src/content/topik3/u2.ts';
import service from '../../src/content/topik3/u3.ts';
import health from '../../src/content/topik3/u4.ts';
import experiences from '../../src/content/topik3/u5.ts';
import publicNews from '../../src/content/topik3/u6.ts';
import opinions from '../../src/content/topik3/u7.ts';
import surveys from '../../src/content/topik3/u8.ts';
import community from '../../src/content/topik3/u9.ts';
import solutions from '../../src/content/topik3/u10.ts';
import argumentsUnit from '../../src/content/topik3/u11.ts';
import finalUnit from '../../src/content/topik3/u12.ts';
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

describe('TOPIK II grade 3 shopping and service unit', () => {
  it('adds eight lessons with fresh sources, ten words and separate exercises for three skills', () => {
    expect(service.days.map(({ day }) => day)).toEqual([9, 10, 11, 12]);
    expect(service.lessons).toHaveLength(8);
    expect(new Set(service.lessons.map(({ skill }) => skill))).toEqual(new Set(['grammar', 'reading', 'listening', 'writing']));
    const words = topik3VocabManifest.filter(({ unitId }) => unitId === service.unit.id);
    expect(words).toHaveLength(10);
    expect(service.lessons.flatMap(lesson => lesson.vocabIds ?? [])).toEqual(words.map(({ id }) => id));
    for (const word of words) {
      expect(pack.vocab.find(({ id }) => id === word.id)).toMatchObject({ stageId: 'ko:stage:topik3' });
      expect(service.tests.at(-1)?.reviewVocabIds).toContain(word.id);
    }
    const seenTexts = new Set([unit, scheduling, service].flatMap(chapter => [
      ...chapter.lessons.flatMap(({ questions }) => questions),
      ...(chapter === service ? [] : chapter.assessments),
    ]).flatMap(question => [question.passage, question.stimulus?.text]).filter(Boolean));
    const questions = new Map(service.assessments.map(question => [question.id, question]));
    for (const [day, test] of service.tests.entries()) {
      const items = test.questionIds.map(id => questions.get(id)!);
      expect(items).toHaveLength(day === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(day === 3 ? 6 : 3);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength([2, 3, 2, 6][day]!);
      expect(items.filter(item => item.kind === 'choice' && item.passage).length).toBeGreaterThanOrEqual(3);
      expect(items.every(item => !seenTexts.has(item.passage) && !seenTexts.has(item.stimulus?.text))).toBe(true);
    }
  });

  it('accepts a formal alternative in the return email and rejects changing the requested item', () => {
    const question = service.assessments.find(item => item.kind === 'typed' && item.passage?.includes('냄비 본체는 그대로'))!;
    expect(gradeAnswer('새 뚜껑을 보내 주시기 바랍니다.', question).correct).toBe(true);
    expect(gradeAnswer('새 뚜껑을 보내 주십시오.', question).correct).toBe(true);
    expect(gradeAnswer('냄비를 새것으로 교환해 주십시오.', question).correct).toBe(false);
  });

  it('unlocks day 9 after the scheduling checkpoint without changing saved days', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = scheduling.days.at(-1)!;
    const opening = service.days[0]!;
    const at = '2026-12-13';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(opening.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === opening.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(progress.tests[previous.testId]?.passed).toBe(true);
    expect(computeCourseState(index, progress).current?.day.id).toBe(opening.id);
  });
});

describe('TOPIK II grade 3 health and habits unit', () => {
  it('pairs eight lessons with fresh listening, reading and writing across days 13–16', () => {
    expect(health.days.map(({ day }) => day)).toEqual([13, 14, 15, 16]);
    expect(health.lessons).toHaveLength(8);
    expect(new Set(health.lessons.map(({ skill }) => skill))).toEqual(new Set(['listening', 'reading', 'writing']));
    const words = topik3VocabManifest.filter(({ unitId }) => unitId === health.unit.id);
    expect(words).toHaveLength(8);
    expect(health.lessons.flatMap(lesson => lesson.vocabIds ?? [])).toEqual(words.map(({ id }) => id));
    for (const word of words) {
      expect(pack.vocab.find(({ id }) => id === word.id)).toMatchObject({ stageId: 'ko:stage:topik3' });
      expect(health.tests.at(-1)?.reviewVocabIds).toContain(word.id);
    }
    const earlier = [unit, scheduling, service, health].flatMap(chapter => [
      ...chapter.lessons.flatMap(({ questions }) => questions),
      ...(chapter === health ? [] : chapter.assessments),
    ]);
    const seen = new Set(earlier.flatMap(item => [item.passage, item.stimulus?.text]).filter(Boolean));
    const byId = new Map(health.assessments.map(item => [item.id, item]));
    for (const [day, test] of health.tests.entries()) {
      const items = test.questionIds.map(id => byId.get(id)!);
      expect(items).toHaveLength(day === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(day === 3 ? 6 : 3);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength([3, 3, 2, 6][day]!);
      expect(items.filter(item => item.kind === 'choice' && item.passage).length).toBeGreaterThanOrEqual(3);
      expect(items.every(item => !seen.has(item.passage) && !seen.has(item.stimulus?.text))).toBe(true);
    }
  });

  it('grades each gap of the same paragraph and rejects mixing the observation and advice', () => {
    const pair = health.assessments.filter(item =>
      item.kind === 'typed' && item.passage?.includes('즉, (㉠). 그러므로') && item.passage.includes('(㉡).'));
    expect(pair).toHaveLength(2);
    const [observation, advice] = pair;
    expect(observation!.passage).toBe(advice!.passage);
    expect(gradeAnswer('영상을 늦게 본 다음 날에는 아침에 일어나기 어려웠다.', observation!).correct).toBe(true);
    expect(gradeAnswer('화면을 일찍 꺼 두는 것이 좋다.', advice!).correct).toBe(true);
    expect(gradeAnswer('화면을 일찍 끄는 것이 좋다.', observation!).correct).toBe(false);
    expect(gradeAnswer('영상을 늦게 본 날은 다음 날 아침에 일어나기 어려웠다.', advice!).correct).toBe(false);
    expect(gradeAnswer('화면을 늦게 끄는 것이 좋다.', advice!).correct).toBe(false);
  });

  it('opens day 13 after completing the shopping and service checkpoint', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = service.days.at(-1)!;
    const opening = health.days[0]!;
    const at = '2026-12-13';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(opening.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === opening.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(progress.tests[previous.testId]?.passed).toBe(true);
    expect(computeCourseState(index, progress).current?.day.id).toBe(opening.id);
  });
});

describe('TOPIK II grade 3 experiences and mistakes unit', () => {
  it('tests listening, reading and writing with distinct sources across four days', () => {
    expect(experiences.days.map(({ day }) => day)).toEqual([17, 18, 19, 20]);
    expect(experiences.lessons).toHaveLength(8);
    expect(new Set(experiences.lessons.map(({ skill }) => skill))).toEqual(new Set(['listening', 'reading', 'writing']));
    const words = topik3VocabManifest.filter(({ unitId }) => unitId === experiences.unit.id);
    expect(experiences.lessons.flatMap(lesson => lesson.vocabIds ?? [])).toEqual(words.map(({ id }) => id));
    const byId = new Map(experiences.assessments.map(question => [question.id, question]));
    const sourceTexts = (questions: typeof experiences.assessments) =>
      questions.flatMap(question => [question.passage, question.stimulus?.text].filter(Boolean));
    const earlier = [unit, scheduling, service, health].flatMap(chapter => chapter.assessments);
    const seen = new Set(sourceTexts([...earlier, ...experiences.lessons.flatMap(({ questions }) => questions)]));

    for (const [day, test] of experiences.tests.entries()) {
      const items = test.questionIds.map(id => byId.get(id)!);
      expect(items).toHaveLength(day === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(day === 3 ? 6 : 3);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength([3, 3, 2, 6][day]!);
      expect(items.filter(item => item.kind === 'choice' && item.passage)).toHaveLength(day === 3 ? 8 : 4);
      const sources = sourceTexts(items);
      expect(sources.every(source => !seen.has(source))).toBe(true);
      sources.forEach(source => seen.add(source));
    }
  });

  it('grades the two gaps independently and offers a self-check for the free narrative', () => {
    const pair = experiences.assessments.filter(question => question.kind === 'typed' && question.passage?.includes('이 일로 파일 이름만 확인해서는'));
    expect(pair).toHaveLength(2);
    const [limitation, result] = pair;
    expect(gradeAnswer('파일에 어떤 내용이 들어 있는지 알 수 없었다.', limitation!).correct).toBe(true);
    expect(gradeAnswer('이번에는 올바른 자료를 보낼 수 있었다.', result!).correct).toBe(true);
    expect(gradeAnswer('올바른 자료를 보낼 수 있었다.', limitation!).correct).toBe(false);
    expect(gradeAnswer('올바른 자료를 보낼 수 없었다.', result!).correct).toBe(false);
    expect(pack.lessons.find(lesson => lesson.id === 'ko:lesson:s3u5-write-experience')?.guide?.recall?.answer.vi).toContain('제시간에');
  });

  it('opens day 17 after the health checkpoint with existing test progress', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = health.days.at(-1)!;
    const opening = experiences.days[0]!;
    const at = '2026-12-14';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(opening.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === opening.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(progress.tests[previous.testId]?.passed).toBe(true);
    expect(computeCourseState(index, progress).current?.day.id).toBe(opening.id);
  });
});

describe('TOPIK II grade 3 short news and public announcements unit', () => {
  it('schedules eight lessons and assesses the three skills with new material', () => {
    expect(publicNews.days.map(({ day }) => day)).toEqual([21, 22, 23, 24]);
    expect(publicNews.lessons).toHaveLength(8);
    expect(new Set(publicNews.lessons.map(({ skill }) => skill))).toEqual(new Set(['listening', 'reading', 'writing']));
    const words = topik3VocabManifest.filter(({ unitId }) => unitId === publicNews.unit.id);
    expect(publicNews.lessons.flatMap(lesson => lesson.vocabIds ?? [])).toEqual(words.map(({ id }) => id));
    expect(pack.lessons.find(lesson => lesson.id === 'ko:lesson:s3u6-write-short-brief')?.guide?.recall?.answer.vi).toContain('추산했다');
    const byId = new Map(publicNews.assessments.map(question => [question.id, question]));
    const sourceTexts = (questions: typeof publicNews.assessments) =>
      questions.flatMap(question => [question.passage, question.stimulus?.text].filter(Boolean));
    const previous = [unit, scheduling, service, health, experiences].flatMap(chapter => chapter.assessments);
    const seen = new Set(sourceTexts([...previous, ...publicNews.lessons.flatMap(({ questions }) => questions)]));
    for (const [day, test] of publicNews.tests.entries()) {
      const items = test.questionIds.map(id => byId.get(id)!);
      expect(items).toHaveLength(day === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(day === 3 ? 6 : 3);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength([3, 3, 2, 6][day]!);
      const reading = items.filter(item => item.kind === 'choice' && (item.passage || resolveHeadline(item.prompt)));
      expect(reading).toHaveLength(day === 3 ? 8 : 4);
      const sources = sourceTexts(items);
      expect(sources.every(source => !seen.has(source))).toBe(true);
      sources.forEach(source => seen.add(source));
    }
  });

  it('accepts phrasing variants and rejects a premature claim that an estimate is final', () => {
    const gaps = publicNews.assessments.filter(question => question.kind === 'typed' && question.passage?.includes('육백 명이라는 숫자를'));
    expect(gaps).toHaveLength(2);
    const [status, nextStep] = gaps;
    expect(gradeAnswer('확정된 수치로 보기 어렵다.', status!).correct).toBe(true);
    expect(gradeAnswer('확정된 수치로 볼 수 있다.', status!).correct).toBe(false);
    expect(gradeAnswer('전체 통계가 공개될 때까지 기다려야 한다.', nextStep!).correct).toBe(true);
    expect(gradeAnswer('이미 나온 숫자를 사용하면 된다.', nextStep!).correct).toBe(false);
  });

  it('opens day 21 after the experiences checkpoint through the normal progress reducer', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = experiences.days.at(-1)!;
    const opening = publicNews.days[0]!;
    const at = '2026-12-14';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(opening.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === opening.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(computeCourseState(index, progress).current?.day.id).toBe(opening.id);
  });
});

function resolveHeadline(prompt: typeof publicNews.assessments[number]['prompt']): boolean {
  return Object.values(prompt).some(value => value.includes('제목과 같은 내용의 기사를 고르십시오.'));
}

describe('TOPIK II grade 3 opinions unit', () => {
  it('uses new material for assessments and includes listening, reading and writing every day', () => {
    expect(opinions.days.map(({ day }) => day)).toEqual([25, 26, 27, 28]);
    expect(opinions.lessons).toHaveLength(8);
    expect(new Set(opinions.lessons.map(({ skill }) => skill))).toEqual(new Set(['listening', 'reading', 'writing']));
    const words = topik3VocabManifest.filter(({ unitId }) => unitId === opinions.unit.id);
    expect(opinions.lessons.flatMap(lesson => lesson.vocabIds ?? [])).toEqual(words.map(({ id }) => id));
    const byId = new Map(opinions.assessments.map(question => [question.id, question]));
    const seen = new Set([unit, scheduling, service, health, experiences, publicNews, opinions]
      .flatMap(chapter => [...chapter.lessons.flatMap(({ questions }) => questions), ...(chapter === opinions ? [] : chapter.assessments)])
      .flatMap(question => [question.passage, question.stimulus?.text]).filter(Boolean));
    for (const [day, test] of opinions.tests.entries()) {
      const items = test.questionIds.map(id => byId.get(id)!);
      expect(items).toHaveLength(day === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(day === 3 ? 6 : 3);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength([3, 3, 2, 6][day]!);
      expect(items.filter(item => item.kind === 'choice' && item.passage)).toHaveLength(day === 3 ? 8 : 4);
      const sources = items.flatMap(item => [item.passage, item.stimulus?.text]).filter(Boolean);
      expect(sources.every(source => !seen.has(source))).toBe(true);
      sources.forEach(source => seen.add(source));
    }
  });

  it('accepts an evidence-limited answer and rejects reversed or unsupported claims', () => {
    const gaps = opinions.assessments.filter(question => question.kind === 'typed' && question.passage?.includes('사진과 짧은 설명이 (㉠)'));
    expect(gaps).toHaveLength(2);
    const [benefit, evidence] = gaps;
    expect(gradeAnswer('학생들이 쓰레기를 분리하는 데 도움이 될 수 있다.', benefit!).correct).toBe(true);
    expect(gradeAnswer('학생들이 쓰레기를 분리하는 데 항상 도움이 된다.', benefit!).correct).toBe(false);
    expect(gradeAnswer('다른 반의 결과도 확인해야 한다.', evidence!).correct).toBe(true);
    expect(gradeAnswer('다른 반의 결과를 확인할 필요가 없다.', evidence!).correct).toBe(false);
    expect(pack.lessons.find(lesson => lesson.id === 'ko:lesson:s3u7-write-opinion-brief')?.guide?.recall?.answer.vi).toContain('그 이유는');
  });

  it('opens day 25 after the public news checkpoint without resetting earlier progress', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = publicNews.days.at(-1)!;
    const opening = opinions.days[0]!;
    const at = '2026-12-14';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(opening.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === opening.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(progress.tests[previous.testId]?.passed).toBe(true);
    expect(computeCourseState(index, progress).current?.day.id).toBe(opening.id);
  });
});

describe('TOPIK II grade 3 surveys and data unit', () => {
  it('schedules eight lessons with independent listening, reading and writing assessments', () => {
    expect(surveys.days.map(({ day }) => day)).toEqual([29, 30, 31, 32]);
    expect(surveys.lessons).toHaveLength(8);
    expect(new Set(surveys.lessons.map(({ skill }) => skill))).toEqual(new Set(['listening', 'reading', 'writing']));
    const byId = new Map(surveys.assessments.map(question => [question.id, question]));
    const previous = [unit, scheduling, service, health, experiences, publicNews, opinions, surveys];
    const seen = new Set(previous.flatMap(chapter => [
      ...chapter.lessons.flatMap(({ questions }) => questions), ...(chapter === surveys ? [] : chapter.assessments),
    ]).flatMap(question => [question.passage, question.stimulus?.text]).filter(Boolean));
    for (const [day, test] of surveys.tests.entries()) {
      const items = test.questionIds.map(id => byId.get(id)!);
      expect(items).toHaveLength(day === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(day === 3 ? 6 : 3);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength([3, 3, 2, 6][day]!);
      expect(items.filter(item => item.kind === 'choice' && item.passage)).toHaveLength(day === 3 ? 8 : 4);
      const sources = items.flatMap(item => [item.passage, item.stimulus?.text]).filter(Boolean);
      expect(sources.every(source => !seen.has(source))).toBe(true);
      sources.forEach(source => seen.add(source));
    }
  });

  it('separates percentage points from relative growth and provides a consistent model text', () => {
    const question = surveys.assessments.find(item => item.kind === 'typed' && item.id === 'ko:assessment:s3u8-day29-assessment-7')!;
    expect(gradeAnswer('두 곳의 격차는 10퍼센트포인트다.', question).correct).toBe(true);
    expect(gradeAnswer('두 곳의 격차는 10퍼센트다.', question).correct).toBe(false);
    const task = pack.lessons.find(lesson => lesson.id === 'ko:lesson:s3u8-write-data-summary')!.guide!.writing!;
    expect([task.minLength, task.maxLength]).toEqual([200, 300]);
    expect([...task.model]).toHaveLength(242);
    expect(task.percentages?.rows.map(row => row.value)).toEqual([60, 38, 40, 62]);
    expect(task.model).toContain('22퍼센트포인트');
  });

  it('opens day 29 through the existing grade 3 checkpoint and keeps the preceding result', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = opinions.days.at(-1)!;
    const next = surveys.days[0]!;
    const at = '2026-12-15';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(next.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === next.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(progress.tests[previous.testId]?.passed).toBe(true);
    expect(computeCourseState(index, progress).current?.day.id).toBe(next.id);
  });
});

describe('TOPIK II grade 3 events and community unit', () => {
  it('uses fresh listening and reading passages and includes writing every day', () => {
    expect(community.days.map(({ day }) => day)).toEqual([33, 34, 35, 36]);
    expect(community.lessons).toHaveLength(8);
    expect(new Set(community.lessons.map(({ skill }) => skill))).toEqual(new Set(['listening', 'reading', 'writing']));
    const byId = new Map(community.assessments.map(question => [question.id, question]));
    const chapters = [unit, scheduling, service, health, experiences, publicNews, opinions, surveys, community];
    const seen = new Set(chapters.flatMap(chapter => [
      ...chapter.lessons.flatMap(({ questions }) => questions), ...(chapter === community ? [] : chapter.assessments),
    ]).flatMap(question => [question.passage, question.stimulus?.text]).filter(Boolean));
    for (const [day, test] of community.tests.entries()) {
      const items = test.questionIds.map(id => byId.get(id)!);
      expect(items).toHaveLength(day === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(day === 3 ? 6 : 3);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength([3, 3, 2, 6][day]!);
      expect(items.filter(item => item.kind === 'choice' && item.passage)).toHaveLength(day === 3 ? 8 : 4);
      const sources = items.flatMap(item => [item.passage, item.stimulus?.text]).filter(Boolean);
      expect(sources.every(source => !seen.has(source))).toBe(true);
      sources.forEach(source => seen.add(source));
    }
  });

  it('keeps references, reported reactions and the open writing task grounded in their sources', () => {
    const insertion = community.assessments.find(question => question.kind === 'choice' && resolveText(question.prompt, 'vi').includes('나누어 주었다.”가'))!;
    expect(insertion.passage).toContain('(가) 이 책자에는');
    expect(insertion.kind === 'choice' && insertion.options[insertion.correctIndex]).toBe('(가)');
    const reaction = community.assessments.find(question => question.kind === 'typed' && resolveText(question.prompt, 'vi').includes('nghe rõ lời thoại'))!;
    expect(gradeAnswer('한 참가자가 대사가 잘 들렸다고 말했다.', reaction).correct).toBe(true);
    expect(gradeAnswer('모든 참가자가 대사가 잘 들렸다고 말했다.', reaction).correct).toBe(false);
    const task = pack.lessons.find(lesson => lesson.id === 'ko:lesson:s3u9-write-custom-guide')!.guide!.writing!;
    expect([...task.model].length).toBeGreaterThanOrEqual(task.minLength);
    expect([...task.model].length).toBeLessThanOrEqual(task.maxLength);
    expect(task.model).toContain('집마다 인사하는 방식이 조금 다르므로');
  });

  it('unlocks day 33 using the existing checkpoint and keeps the day 32 result', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = surveys.days.at(-1)!;
    const next = community.days[0]!;
    const at = '2026-12-15';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(next.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === next.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(progress.tests[previous.testId]?.passed).toBe(true);
    expect(computeCourseState(index, progress).current?.day.id).toBe(next.id);
  });
});

describe('TOPIK II grade 3 problems and solutions unit', () => {
  it('schedules three skills and uses new paired audio and reading sources', () => {
    expect(solutions.days.map(({ day }) => day)).toEqual([37, 38, 39, 40]);
    expect(solutions.lessons).toHaveLength(8);
    expect(new Set(solutions.lessons.map(({ skill }) => skill))).toEqual(new Set(['listening', 'reading', 'writing']));

    const chapters = [unit, scheduling, service, health, experiences, publicNews, opinions, surveys, community, solutions];
    const earlierQuestions = chapters.flatMap(chapter => [
      ...chapter.lessons.flatMap(({ questions }) => questions), ...(chapter === solutions ? [] : chapter.assessments),
    ]);
    const usedSources = new Set(earlierQuestions.flatMap(question => [question.passage, question.stimulus?.text]).filter(Boolean));
    const byId = new Map(solutions.assessments.map(question => [question.id, question]));
    for (const [day, test] of solutions.tests.entries()) {
      const items = test.questionIds.map(id => byId.get(id)!);
      expect(items).toHaveLength(day === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(day === 3 ? 6 : 3);
      const listening = items.filter(item => item.stimulus?.kind === 'audio');
      const reading = items.filter(item => item.kind === 'choice' && item.passage);
      expect(listening).toHaveLength([3, 3, 2, 6][day]!);
      expect(reading).toHaveLength(day === 3 ? 8 : 4);
      expect(new Set(listening.map(item => item.stimulus?.text)).size).toBe(day === 3 ? 2 : 1);
      expect(new Set(reading.map(item => item.passage)).size).toBe(day === 3 ? 2 : 1);

      const sources = items.flatMap(item => [item.passage, item.stimulus?.text]).filter(Boolean);
      expect(sources.every(source => !usedSources.has(source))).toBe(true);
      sources.forEach(source => usedSources.add(source));
    }
  });

  it('keeps both blanks in each writing passage and the model report consistent with the source', () => {
    const questions = solutions.tests.at(-1)!.questionIds.map(id => solutions.assessments.find(item => item.id === id)!);
    const message = questions.filter(item => item.kind === 'typed' && item.passage?.includes('다른 방을 준비하려면'));
    const explanation = questions.filter(item => item.kind === 'typed' && item.passage?.includes('입구에서는 화면을'));
    for (const pair of [message, explanation]) {
      expect(pair).toHaveLength(2);
      expect(resolveText(pair[0]!.prompt, 'vi')).toContain('(㉠)');
      expect(resolveText(pair[1]!.prompt, 'vi')).toContain('(㉡)');
      expect(pair[0]!.passage).toBe(pair[1]!.passage);
    }
    expect(gradeAnswer('해당 연습실을 이용할 수 없습니다.', message[0]!).correct).toBe(true);
    expect(gradeAnswer('이용 인원을 회신해 주십시오.', message[1]!).correct).toBe(true);
    expect(gradeAnswer('밤에도 잘 보이는지는 아직 모른다.', explanation[1]!).correct).toBe(true);
    expect(gradeAnswer('밤에도 잘 보인다.', explanation[1]!).correct).toBe(false);

    const task = pack.lessons.find(lesson => lesson.id === 'ko:lesson:s3u10-write-solution-report')!.guide!.writing!;
    expect([task.minLength, task.maxLength]).toEqual([200, 300]);
    expect([...task.model].length).toBeGreaterThanOrEqual(task.minLength);
    expect([...task.model].length).toBeLessThanOrEqual(task.maxLength);
    expect(task.percentages?.rows.map(row => row.value)).toEqual([48, 68, 65, 70]);
    for (const value of [20, 5, 2]) expect(task.model).toContain(`${value}퍼센트포인트`);
  });

  it('opens day 37 after the previous checkpoint without changing its result', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = community.days.at(-1)!;
    const next = solutions.days[0]!;
    const at = '2026-12-15';
    expect(index.days[index.days.indexOf(previous) + 1]?.id).toBe(next.id);
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === next.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(progress.tests[previous.testId]?.passed).toBe(true);
    expect(computeCourseState(index, progress).current?.day.id).toBe(next.id);
  });
});

describe('TOPIK II grade 3 argument unit', () => {
  it('has eight lessons and independent listening, reading and contextual writing assessments', () => {
    expect(argumentsUnit.days.map(({ day }) => day)).toEqual([41, 42, 43, 44]);
    expect(argumentsUnit.lessons.map(({ skill }) => skill)).toEqual([
      'listening', 'reading', 'listening', 'reading', 'writing', 'writing', 'reading', 'writing',
    ]);
    const seen = new Set([
      ...pack.assessments.filter(question => !question.id.startsWith('ko:assessment:s3u11-')),
      ...pack.lessons.flatMap(lesson => lesson.questions),
    ].flatMap(question => [question.passage, question.stimulus?.text]).filter(Boolean));
    const byId = new Map(argumentsUnit.assessments.map(question => [question.id, question]));
    for (const [i, test] of argumentsUnit.tests.entries()) {
      const items = test.questionIds.map(id => byId.get(id)!);
      expect(items).toHaveLength(i === 3 ? 20 : 10);
      expect(items.filter(item => item.kind === 'typed')).toHaveLength(i === 3 ? 6 : 3);
      expect(items.filter(item => item.stimulus?.kind === 'audio')).toHaveLength([3, 3, 2, 6][i]!);
      expect(items.filter(item => item.kind === 'choice' && item.passage)).toHaveLength(i === 3 ? 8 : 4);
      const sources = items.flatMap(item => [item.passage, item.stimulus?.text]).filter(Boolean);
      expect(sources.some(source => seen.has(source))).toBe(false);
      sources.forEach(source => seen.add(source));
    }
  });

  it('grades scoped claims and builds from a short paragraph to a full question 54 task', () => {
    const scope = argumentsUnit.assessments.find(item => item.kind === 'typed' && resolveText(item.prompt, 'vi').includes('Chỉ từ việc được quan tâm'))!;
    expect(gradeAnswer('관심만으로는 실제 이용 정도를 알기 어렵다.', scope).correct).toBe(true);
    expect(gradeAnswer('관심만으로는 실제 이용 정도를 알 수 있다.', scope).correct).toBe(false);

    const shortTask = pack.lessons.find(lesson => lesson.id === 'ko:lesson:s3u11-write-support-and-limit')!.guide!.writing!;
    const essay = pack.lessons.find(lesson => lesson.id === 'ko:lesson:s3u11-write-a-full-argument')!.guide!.writing!;
    expect([shortTask.minLength, shortTask.maxLength]).toEqual([120, 180]);
    expect([essay.minLength, essay.maxLength]).toEqual([600, 700]);
    expect(resolveText(essay.prompt, 'vi').match(/\?/gu)).toHaveLength(3);
    expect(essay.model.split('\n\n')).toHaveLength(4);
    expect([...essay.model.replace(/\n/gu, '')].length).toBeGreaterThanOrEqual(essay.minLength);
    expect([...essay.model.replace(/\n/gu, '')].length).toBeLessThanOrEqual(essay.maxLength);
  });

  it('unlocks day 41 after the previous checkpoint and keeps its score', () => {
    const index = buildCourseIndex(pack, 'topik');
    const previous = solutions.days.at(-1)!;
    const next = argumentsUnit.days[0]!;
    const at = '2026-12-16';
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: previous.id, at });
    for (const id of previous.mainQuestIds) {
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
    }
    expect(computeCourseState(index, progress).days.find(item => item.day.id === next.id)?.unlocked).toBe(false);
    progress = progressReducer(progress, {
      type: 'test-submitted', testId: previous.testId, correct: 17, total: 20, passed: true, wrongQuestionIds: [], at,
    });
    expect(progress.tests[previous.testId]?.lastCorrect).toBe(17);
    expect(computeCourseState(index, progress).current?.day.id).toBe(next.id);
  });
});

describe('TOPIK II grade 3 final unit', () => {
  it('schedules a timed final with separate, independently scored listening and reading sections', () => {
    expect(finalUnit.days.map(day => day.day)).toEqual([45, 46, 47, 48]);
    expect(finalUnit.lessons).toHaveLength(8);
    expect(finalUnit.tests.map(test => test.questionIds.length)).toEqual([10, 10, 10, 60]);
    const exam = finalUnit.tests.at(-1)!.exam!;
    expect(exam.sections.map(section => [resolveText(section.title, 'vi'), section.durationSeconds, section.questionIds.length]))
      .toEqual([['Nghe', 2100, 30], ['Đọc', 2400, 30]]);
    const byId = new Map(finalUnit.assessments.map(question => [question.id, question]));
    const itemGroups = exam.sections.map(part => part.questionIds.map(id => byId.get(id)!));
    expect(itemGroups[0]!.every(q => q.kind === 'choice' && q.stimulus?.kind === 'audio' && !q.passage)).toBe(true);
    expect(itemGroups[1]!.every(q => q.kind === 'choice' && q.passage && !q.stimulus)).toBe(true);
    const finalIds = new Set(itemGroups.flat().map(item => item.id));
    const seen = new Set([
      ...pack.lessons.flatMap(lesson => lesson.questions),
      ...pack.assessments.filter(item => !finalIds.has(item.id)),
    ].flatMap(item => [item.passage, item.stimulus?.text]).filter(Boolean));
    expect(itemGroups.flat().some(item => seen.has(item.passage ?? item.stimulus?.text))).toBe(false);
    const score = scoreTest(exam.sections.flatMap((section, i) => section.questionIds.map((questionId, index) => ({
      questionId, correct: index < [25, 17][i]!,
    }))), undefined, exam);
    expect(score).toMatchObject({ points: 42, maxPoints: 60, requiredPoints: 42, passed: true });
    expect(score.sectionScores).toEqual([
      { correct: 25, total: 30, points: 25, maxPoints: 30 },
      { correct: 17, total: 30, points: 17, maxPoints: 30 },
    ]);
  });

  it('requires both day 48 lessons before opening the final and supplies two open writing tasks', () => {
    const index = buildCourseIndex(pack, 'topik');
    const day = finalUnit.days.at(-1)!;
    const at = '2026-12-16';
    let progress = progressReducer(emptyProgress(), { type: 'starting-point-set', source: 'manual', dayId: day.id, at });
    for (const [i, id] of day.mainQuestIds.entries()) {
      expect(computeCourseState(index, progress).days.find(row => row.day.id === day.id)?.test?.status).toBe('locked');
      const quest = index.quests.get(id)!;
      for (const lessonId of quest.lessonIds) {
        const task = index.lessons.get(lessonId)!.guide!.writing!;
        expect([task.minLength, task.maxLength]).toEqual(i === 0 ? [200, 300] : [600, 700]);
        progress = progressReducer(progress, { type: 'lesson-completed', quest, lessonId, at });
      }
    }
    expect(computeCourseState(index, progress).days.find(row => row.day.id === day.id)?.test?.status).toBe('available');
  });
});
