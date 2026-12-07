import type { Stage } from '@solo/content-schema';
import { authored } from './provenance.ts';

const file = 'languages/ko/src/content/stages.ts';

/**
 * The Hangul foundation (no level code) comes first, then one stage per TOPIK level.
 * Stage ids use the course slug (topik1..topik6) and the level codes are the bare digits of the framework.
 */
export const stages: readonly Stage[] = [
  {
    id: 'ko:stage:hangul', courseCode: 'topik', order: 0, frameworkCode: 'topik', levelCode: null,
    labels: { vi: 'Nền tảng Hangul' },
    ...authored(file, 'stages', 'hangul'),
  },
  ...(['1', '2', '3', '4', '5', '6'] as const).map((level, index): Stage => ({
    id: `ko:stage:topik${level}`, courseCode: 'topik', order: index + 1, frameworkCode: 'topik', levelCode: level,
    labels: { vi: `TOPIK ${level}` },
    ...authored(file, 'stages', `topik${level}`),
  })),
];

export default stages;
