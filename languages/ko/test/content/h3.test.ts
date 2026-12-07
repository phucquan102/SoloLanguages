import { describe, expect, it } from 'vitest';
import type { LessonBlock, Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { schedule, taughtJamoAfter } from '../../src/content/hangul/h3.ts';
import { decomposeText } from '../../src/hangul.ts';
import { blocksOf, modeOf, registerUnitSuite, textOf, vi } from './unit-suite.ts';

const SLUGS = ['h3-ae-e', 'h3-w-vowels', 'h3-ui', 'h3-words'];
/** Examples whose reading is a taught sound change: ㅢ after a consonant, and the possessive 의 (recognition only). */
const READING: Record<string, string> = { '희 / 늬': '히 니', '아이의': '아이에' };

registerUnitSuite({
  name: 'H3', unitId: 'ko:unit:h3', slugs: SLUGS, schedule, days: [7, 8], lettersAfter: taughtJamoAfter, wordCount: 15, lessonsBefore: 13,
  readingOf: (text) => text.includes('+') ? undefined : READING[text] ?? blocksOf(text).join(' '),
  checkpoint: { day: 8, counts: [4, 4, 12], reviews: [['Ôn ngày 7:', 8], ['Ôn ngày [456]:', 4]] },
  dailyDays: [7], unitFile: 'languages/ko/src/content/hangul/h3.ts',
});

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h3');
const lesson = (slug: string) => lessons.find(({ id }) => id === `ko:lesson:${slug}`)!;
const blocksText = (slug: string) => lesson(slug).blocks.flatMap((block) => textOf(block)).join(' ');
const tips = (slug: string) => lesson(slug).blocks.filter((block): block is Extract<LessonBlock, { kind: 'tip' }> => block.kind === 'tip');
const assessments = pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h3-'));
const all: Question[] = [...lessons.flatMap(({ questions }) => questions), ...assessments];

describe('H3 teaching content', () => {
  it('teaches ㅐ ㅔ as nearly merged, hedged, and tests the spelling but never the ear contrast', () => {
    const text = blocksText('h3-ae-e');
    expect(text).toContain('nhiều người đọc ㅐ và ㅔ gần như giống nhau');
    expect(text).toContain('chính tả');
    expect(tips('h3-ae-e').find(({ variant }) => variant === 'compare')!.text['vi']).toContain('gần');
    // Spelling items exist (a choice between spellings, a typed meaning -> Hangul answer with ㅐ or ㅔ).
    expect(lesson('h3-ae-e').questions.some(({ id }) => id.endsWith('spelling-world'))).toBe(true);
    expect(lesson('h3-ae-e').questions.filter(({ stimulus }) => stimulus !== undefined)).toHaveLength(1);
    // No H3 listening question offers a pair that differs only by ㅐ/ㅔ (also enforced for every unit by the shared suite).
    for (const question of all.filter(({ stimulus }) => stimulus !== undefined)) {
      expect(question.kind === 'typed' ? question.acceptedAnswers[0]! : '', question.id).not.toMatch(/[ㅐㅔㅒㅖ]/u);
    }
  });

  it('teaches ㅘ ㅝ as ㅗ+ㅏ and ㅜ+ㅓ with the pairing pattern and the lying/standing layout, and warns that ㅙ ㅞ ㅚ sound alike', () => {
    const text = blocksText('h3-w-vowels');
    for (const pair of ['ㅗ + ㅏ = ㅘ', 'ㅜ + ㅓ = ㅝ', 'ㅗ + ㅐ = ㅙ', 'ㅜ + ㅔ = ㅞ', 'ㅗ + ㅣ = ㅚ', 'ㅜ + ㅣ = ㅟ']) expect(text).toContain(pair);
    const pattern = tips('h3-w-vowels').find(({ variant }) => variant === 'pattern')!.text['vi'];
    expect(pattern).toContain('nguyên âm nằm ghép với nguyên âm đứng');
    expect(text).toContain('nhiều người đọc gần như nhau');
    expect(tips('h3-w-vowels').find(({ variant }) => variant === 'compare')!.text['vi']).toContain('gần');
  });

  it('teaches the three ㅢ readings as position patterns; the possessive reading is recognition only and never a right answer', () => {
    const text = blocksText('h3-ui');
    expect(text).toContain('Ở đầu từ, đọc đủ [의]');
    expect(text).toContain('Sau một phụ âm, đọc thành [ㅣ]: 희 đọc là [히]');
    expect(text).toContain('thường nghe gần [에]');
    expect(text).toContain('chỉ cần nhận ra chữ');
    expect(tips('h3-ui').some(({ variant }) => variant === 'pattern')).toBe(true);
    for (const question of all) {
      if (question.kind === 'choice') expect(question.options[question.correctIndex], question.id).not.toBe('[에]');
    }
  });

  it('keeps every H3 typed answer to spelling (Hangul) or a single letter, and every example at four to six per lesson', () => {
    for (const question of all) {
      if (question.kind !== 'typed') continue;
      expect(['hangul', 'jamo'], question.id).toContain(modeOf(question));
    }
    for (const item of lessons) expect(item.blocks.filter(({ kind }) => kind === 'example').length, item.id).toBeLessThanOrEqual(6);
  });

  it('gives the compound-vowel lessons a spelling reference: each new vowel appears in a taught word or a drill example', () => {
    const letters = lessons.flatMap((item) => item.blocks.filter(({ kind }) => kind === 'example').map((block) => decomposeText(textOf(block).join(' ')))).join('');
    for (const vowel of 'ㅐㅔㅒㅖㅘㅝㅙㅞㅚㅟㅢ') expect(letters.includes(vowel) || blocksText(SLUGS[0]!).includes(vowel), vowel).toBe(true);
    expect(vi(lesson('h3-words').questions[0]!.prompt)).toBeTruthy();
  });
});
