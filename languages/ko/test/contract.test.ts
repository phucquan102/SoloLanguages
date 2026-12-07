import { runLanguageModuleContract } from '@solo/language-sdk/testing';
import { equivalent, nonEquivalent } from './fixtures/samples.ts';

runLanguageModuleContract(() => import('../src/index.ts'), {
  expectedCode: 'ko', requiredLocales: ['vi'], supportedLocales: ['vi'],
  samples: {
    equivalent, nonEquivalent,
    text: [
      '한국어', '안녕하세요', 'ㅎㅏㄴ', '한', '가', 'ㄱ', 'ㅏ', 'ㄳ', 'ᄀ',
      '한 국 어', 'annyeonghaseyo', 'it’s', '​한‍', 'ㅤ', 'ᅟᅠ', 'ﾡￂ', '㉠', '　﻿',
      '가〮', 'ힰꥠ',
    ],
  },
});
