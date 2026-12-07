import type { Skill } from '@solo/language-sdk';

export const skills = [
  { id: 'vocabulary' }, { id: 'grammar' }, { id: 'reading' },
  { id: 'listening' }, { id: 'speaking' }, { id: 'writing' },
  // Reading and writing the alphabet and syllable blocks (the foundation stage).
  { id: 'ko:hangul' },
  // Sound inventory, final-consonant neutralisation and sound-change rules.
  { id: 'ko:pronunciation' },
] as const satisfies readonly Skill[];
