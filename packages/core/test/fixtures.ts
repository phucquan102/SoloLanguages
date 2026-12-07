import type { ContentPack, Day, Lesson, Question, Quest, Stage, Test } from '@solo/content-schema';

const provenance = {
  source: { file: 'fixture.ts', declaration: 'fixture' },
  license: 'LicenseRef-Test', attribution: 'test', version: '1', retrievedAt: '2026-01-01T00:00:00.000Z',
} as const;

export const choice = (id: string, correctIndex = 1): Question => ({
  id, kind: 'choice', prompt: { vi: `Câu ${id}` }, options: ['a', 'b', 'c'], correctIndex, provenance,
});
export const typed = (id: string, acceptedAnswers: string[]): Question => ({
  id, kind: 'typed', prompt: `Gõ ${id}`, acceptedAnswers, provenance,
});

export const lesson = (id: string, stageId: string | undefined, questions: Question[] = []): Lesson => ({
  id, ...(stageId ? { stageId } : {}), skill: 'vocabulary', blocks: [{ kind: 'text', text: 'x' }], questions, provenance,
});
export const quest = (id: string, lessonIds: string[], xp = 10, stageId: string | undefined = 'x:stage:1'): Quest => ({
  id, ...(stageId ? { stageId } : {}), titles: { vi: id }, skill: 'vocabulary', minutes: 5, xp, lessonIds, optional: false, provenance,
});
export const day = (id: string, n: number, main: string[], side: string[], testId: string, stageId = 'x:stage:1'): Day => ({
  id, stageId, unitId: 'x:unit:1', day: n, mainQuestIds: main, sideQuestIds: side, testId, provenance,
});
export const test = (id: string, questionIds: string[], passRatio = 0.85): Test => ({
  id, kind: 'daily', questionIds, passRatio, provenance,
});
export const stage = (id: string, courseCode: string, order: number): Stage => ({
  id, courseCode, order, levelCode: null, labels: { vi: id }, provenance,
});

/** Two days: day 1 has two main quests + one side quest; day 2 has one main quest. */
export function makePack(): ContentPack {
  const l1 = lesson('l1', 'x:stage:1', [choice('q1')]);
  const l2 = lesson('l2', 'x:stage:1', [typed('q2', ['hello'])]);
  const l3 = lesson('l3', 'x:stage:1');
  const l4 = lesson('l4', 'x:stage:1');
  return {
    schemaVersion: 1,
    language: 'xx',
    stages: [stage('x:stage:1', 'c1', 0), stage('x:stage:other', 'c2', 0)],
    vocab: [],
    lessons: [l1, l2, l3, l4, lesson('stray', 'x:stage:other')],
    quests: [quest('m1', ['l1'], 10), quest('m2', ['l2'], 15), quest('s1', ['l3'], 5), quest('m3', ['l4'], 10)],
    days: [
      day('d2', 2, ['m3'], [], 't2'),
      day('d1', 1, ['m1', 'm2'], ['s1'], 't1'),
    ],
    tests: [test('t1', ['q1', 'a1', 'a2', 'a3']), test('t2', ['a1'])],
    placement: [],
    assessments: [choice('a1'), choice('a2'), choice('a3')],
  };
}
