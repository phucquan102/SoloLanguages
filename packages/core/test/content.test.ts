import { describe, expect, it } from 'vitest';
import { asContentPack, buildCourseIndex, courseHasLessons, resolveQuestLessons, resolveTestQuestions } from '../src/index.ts';
import { makePack, stage } from './fixtures.ts';

describe('content index', () => {
  const pack = makePack();
  it('accepts packs and rejects junk', () => {
    expect(asContentPack(pack)).toBe(pack);
    for (const bad of [null, 3, {}, { schemaVersion: 2 }, { schemaVersion: 1, stages: [], lessons: [] }]) expect(asContentPack(bad)).toBeUndefined();
  });
  it('detects courses that have authored lessons', () => {
    expect(courseHasLessons(pack, 'c1')).toBe(true);
    expect(courseHasLessons(pack, 'c2')).toBe(true);
    expect(courseHasLessons(pack, 'missing')).toBe(false);
    expect(courseHasLessons({ ...pack, stages: [...pack.stages, stage('x:stage:empty', 'c3', 0)] }, 'c3')).toBe(false);
  });
  it('finds lessons through the quest stage when the lesson has none', () => {
    const stub = { ...pack, lessons: [{ ...pack.lessons[0]!, id: 'free' }] as never, quests: [{ ...pack.quests[0]!, lessonIds: ['free'] }] };
    delete (stub.lessons[0] as { stageId?: string }).stageId;
    expect(courseHasLessons(stub, 'c1')).toBe(true);
  });
  it('orders days by stage then day number and excludes other courses', () => {
    const index = buildCourseIndex(pack, 'c1');
    expect(index.days.map((d) => d.id)).toEqual(['d1', 'd2']);
    expect(buildCourseIndex(pack, 'c2').days).toEqual([]);
    expect(index.lessons.has('stray')).toBe(false);
  });
  it('resolves quest lessons and test questions, reporting what is missing', () => {
    const index = buildCourseIndex(pack, 'c1');
    expect(resolveQuestLessons(index, { ...pack.quests[0]!, lessonIds: ['l1', 'nope'] })).toMatchObject({ missing: ['nope'] });
    const resolved = resolveTestQuestions(index, { ...pack.tests![0]!, questionIds: ['q1', 'a2', 'ghost'] });
    expect(resolved.questions.map((q) => q.id)).toEqual(['q1', 'a2']);
    expect(resolved.missing).toEqual(['ghost']);
  });
});
