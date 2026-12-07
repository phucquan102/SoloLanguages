import type { ContentPack } from '@solo/content-schema';
import type { StudyCourse } from '@solo/course-catalog';
import { buildCourseIndex, createGrader } from '@solo/core';

export function fixtureCourse(language = 'xx', course = 'starter'): StudyCourse {
  const provenance = { source: { file: 'fixture.ts', declaration: 'fixture' }, license: 'test', attribution: 'test', version: '1', retrievedAt: '2026-01-01T00:00:00Z' };
  const question = (id: string) => ({ id, kind: 'choice' as const, prompt: { vi: 'Chọn' }, options: ['yes', 'no'], correctIndex: 0, explanations: { vi: 'Đáp án yes' }, provenance });
  const stageId = `${language}:stage:1`;
  const pack: ContentPack = {
    schemaVersion: 1, language, stages: [{ id: stageId, courseCode: course, order: 0, levelCode: null, labels: { vi: 'Cơ bản' }, provenance }],
    vocab: [{ id: 'word1', headword: 'hello', glosses: { vi: 'xin chào' }, fields: {}, examples: [], provenance }],
    lessons: ['one', 'two', 'three'].map((id) => ({ id, stageId, skill: 'vocabulary', titles: { vi: id }, blocks: [{ kind: 'text', text: { vi: 'Học' } }], vocabIds: ['word1'], questions: [question(`q-${id}`)], provenance })),
    quests: ['one', 'two', 'three'].map((id) => ({ id: `quest-${id}`, stageId, skill: 'vocabulary', titles: { vi: id }, minutes: 5, xp: 10, optional: false, lessonIds: [id], provenance })),
    days: [{ id: 'day1', stageId, unitId: 'unit1', day: 1, mainQuestIds: ['quest-one', 'quest-two'], testId: 'test1', provenance }, { id: 'day2', stageId, unitId: 'unit1', day: 2, mainQuestIds: ['quest-three'], testId: 'test2', provenance }],
    tests: ['test1', 'test2'].map((id) => ({ id, kind: 'daily', passRatio: 0.85, questionIds: [`a-${id}`], provenance })),
    assessments: [question('a-test1'), question('a-test2')], placement: [],
  };
  const module: StudyCourse['module'] = {
    sdk: '^0.1.0', levelFrameworks: [], courses: [], skills: [],
    textTools: { normalize: (value) => value, compareAnswer: (value, accepted) => ({ correct: accepted.includes(value) }) },
    manifest: { code: language, nativeName: 'Fixture', names: { vi: 'Thử' }, bcp47: language, glyph: 'X', scripts: ['Latn'], direction: 'ltr', version: '1.0.0' },
  };
  return { language, course, module, pack, index: buildCourseIndex(pack, course), grader: createGrader({ textTools: { compareAnswer: (input, answers) => ({ correct: answers.includes(input) }) } }) };
}
