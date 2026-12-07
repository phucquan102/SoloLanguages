import type { Placement } from '@solo/language-sdk';

// Self-select only, no survey yet. The Hangul foundation is a stage without a level code, so it cannot be
// listed here; a learner who cannot read Hangul starts the course from its first stage.
export const placement = {
  course: 'topik', levels: ['1', '2', '3', '4', '5', '6'],
} as const satisfies Placement;
