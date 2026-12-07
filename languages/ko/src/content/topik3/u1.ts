import type { Day, Lesson, Question, Quest, Test, Unit } from '@solo/content-schema';
import { authored } from '../provenance.ts';
import type { UnitContent } from '../unit-content.ts';

/** Authoring stub: edit this unit only; the barrel already includes it in curriculum order. */
export const unit: Unit = {
  id: 'ko:unit:topik3-1', stageId: 'ko:stage:topik3', order: 1,
  titles: { vi: 'TOPIK 3: đơn vị 1', en: 'TOPIK 3: unit 1' },
  canDo: [],
  ...authored('languages/ko/src/content/topik3/u1.ts', 'unit', 'topik3-1'),
};
export const lessons: readonly Lesson[] = [];
export const quests: readonly Quest[] = [];
export const assessments: readonly Question[] = [];
export const days: readonly Day[] = [];
export const tests: readonly Test[] = [];
export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
