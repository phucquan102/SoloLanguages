import type { Stage } from '@solo/content-schema';
import { authored } from './provenance.ts';

const file = 'languages/ko/src/content/stages.ts';
const levels = [
  ['1', 'complete'], ['2', 'complete'], ['3', 'preview'],
  ['4', 'upcoming'], ['5', 'upcoming'], ['6', 'upcoming'],
] as const;

/**
 * The Hangul foundation (no level code) comes first, then one stage per TOPIK level.
 * Stage ids use the course slug (topik1..topik6) and the level codes are the bare digits of the framework.
 */
export const stages: readonly Stage[] = [
  {
    id: 'ko:stage:hangul', courseCode: 'topik', order: 0, frameworkCode: 'topik', levelCode: null,
    labels: { vi: 'Nền tảng Hangul' },
    availability: 'complete',
    ...authored(file, 'stages', 'hangul'),
  },
  ...levels.map(([level, availability], index): Stage => ({
    id: `ko:stage:topik${level}`, courseCode: 'topik', order: index + 1, frameworkCode: 'topik', levelCode: level,
    labels: { vi: `TOPIK ${index < 2 ? 'I' : 'II'} · Cấp ${level}` },
    availability,
    ...authored(file, 'stages', `topik${level}`),
  })),
];

export default stages;
