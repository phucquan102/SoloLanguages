import type { Course } from '@solo/language-sdk';
import { topik } from '../levels/topik.ts';

// Levels come from the framework definition, in ascending order, so the two cannot drift apart.
// The Hangul foundation is a stage of this course (levelCode null in the content pack), not a level.
export const courses = [{
  code: 'topik',
  framework: topik.code,
  levels: [...topik.levels].sort((a, b) => a.order - b.order).map((level) => level.code),
}] as const satisfies readonly Course[];
