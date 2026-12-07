import type { VocabField } from '@solo/language-sdk';

// Revised Romanization is a reading aid, not required: learners are moved off it after the Hangul stage.
export const vocabFields = [
  { id: 'romanization' }, { id: 'exampleRomanization' },
] as const satisfies readonly VocabField[];
