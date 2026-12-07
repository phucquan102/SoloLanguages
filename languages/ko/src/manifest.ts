import type { LanguageManifest } from '@solo/language-sdk';

export const manifest = {
  code: 'ko',
  bcp47: 'ko',
  nativeName: '한국어',
  glyph: '한',
  names: { vi: 'Tiếng Hàn', en: 'Korean', ko: '한국어' },
  // ISO 15924 "Hang" is Hangul. "Kore" (Hangul plus Han) is not used: the module teaches Hangul, not Hanja.
  scripts: ['Hang'],
  direction: 'ltr',
  version: '0.1.0',
} as const satisfies LanguageManifest;
