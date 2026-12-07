import { describe, expect, it } from 'vitest';
import pack from '../../src/content/index.ts';
import { schedule } from '../../src/content/topik1/u3.ts';
import { t3GrammarManifest, topik1VocabManifest as allVocab } from '../../src/content/manifest/topik1.ts';
import { registerTopikSuite } from './topik-suite.ts';
import { textOf } from './unit-suite.ts';

const rows = allVocab.filter(({ unitId }) => unitId === 'ko:unit:t3');
const SLUGS = ['t3-digits-1', 't3-digits-2', 't3-phone', 't3-tens', 't3-hundreds', 't3-ten-thousands', 't3-months', 't3-dates'];
/** Written particle and ending forms taught before T3 (T1 and T2): T3 teaches no new particle, so every lesson has the same list. */
const FORMS = ['이에요', '예요', '은', '는', '이', '가', '제가', '누가', '의'];
/** New numeral syllables by lesson index (a compound numeral such as 삼십오 is taught once all its syllables are). */
const NEW_SYLLABLES = ['영공일이삼사오', '육칠팔구십', '', '', '백천', '만', '', ''];
const numeralsAt = (at: number): Set<string> => new Set(NEW_SYLLABLES.slice(0, at + 1).join(''));
/** A token made only of taught numeral syllables (삼천오백), or numeral + 월 from the months lesson on (십이월). */
const acceptToken = (token: string, at: number): boolean => {
  const known = numeralsAt(at);
  // a phone number may end in the copula (오육칠팔이에요): the ending is grammar, not part of the number
  const stem = token.replace(/(?:이에요|예요)$/u, '');
  const body = at >= SLUGS.indexOf('t3-months') ? stem.replace(/월$/u, '') : stem;
  return body.length > 0 && [...body].every((char) => known.has(char));
};

registerTopikSuite({
  name: 'T3', unitId: 'ko:unit:t3', slugs: SLUGS, schedule, days: [9, 10, 11, 12], wordCount: 43,
  vocabRows: rows, earlierRows: allVocab.filter(({ unitId }) => ['ko:unit:t1', 'ko:unit:t2'].includes(unitId)), grammarRows: t3GrammarManifest,
  formsAfter: Object.fromEntries(SLUGS.map((slug) => [slug, FORMS])),
  wrongForms: ['이예요', '에요', '아니예요'], names: ['민수', '지은', '수진', '김', '안', '마이', '린'],
  skills: {
    't3-digits-1': 'vocabulary', 't3-digits-2': 'vocabulary', 't3-phone': 'grammar', 't3-tens': 'grammar', 't3-hundreds': 'grammar',
    't3-ten-thousands': 'grammar', 't3-months': 'grammar', 't3-dates': 'writing',
  },
  checkpoint: { day: 12, counts: [4, 4, 12], reviews: [['Ôn ngày 9', 3], ['Ôn ngày 10', 3], ['Ôn ngày 11', 3], ['Ôn T2', 3]] },
  dailyDays: [9, 10, 11], unitFile: 'languages/ko/src/content/topik1/u3.ts', noDialogueLessons: ['t3-digits-1'],
  acceptToken, answerShape: /^[가-힣0-9]+(?:[ -][가-힣0-9]+)*$/u,
});

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:t3');
const lesson = (slug: string) => lessons.find(({ id }) => id === `ko:lesson:${slug}`)!;
const blocksText = (slug: string) => lesson(slug).blocks.flatMap((block) => textOf(block)).join(' ');
const patternOf = (slug: string) => (lesson(slug).blocks.find((block) => block.kind === 'explanation') as { pattern: string }).pattern;
const hasMistake = (slug: string, wrong: string) => lesson(slug).blocks.some((block) => block.kind === 'mistake' && block.wrong === wrong);

describe('T3 teaching content', () => {
  it('teaches 0-10 with two readings of 0 (영 maths, 공 phone numbers) hedged as usual, digit-by-digit phone reading, and 번 after the number', () => {
    expect(patternOf('t3-digits-1')).toBe('영/공 0 · 일 1 · 이 2 · 삼 3 · 사 4 · 오 5');
    expect(blocksText('t3-digits-1')).toContain('thường dùng khi đọc số điện thoại');
    expect(hasMistake('t3-digits-1', '영일영')).toBe(true);
    expect(patternOf('t3-digits-2')).toContain('số + 번 + 이에요');
    expect(hasMistake('t3-digits-2', '번 삼이에요')).toBe(true);
  });

  it('teaches 몇 번, the ending after the last digit of a phone number, and avoids a phone number or answer ending in 이 (2)', () => {
    expect(patternOf('t3-phone')).toContain('전화번호가 몇 번이에요?');
    expect(hasMistake('t3-phone', '전화번호가 몇이에요?')).toBe(true);
    expect(blocksText('t3-phone')).toContain('이 [2]');
    for (const question of pack.lessons.flatMap(({ questions }) => questions).filter(({ id }) => id.startsWith('ko:question:t3-'))) {
      if (question.kind === 'typed') for (const answer of question.acceptedAnswers) expect(answer, question.id).not.toMatch(/이이에요$|이예요$/u);
    }
  });

  it('teaches 11-99 by place value (십 alone for 10, 이십오 not 이오) and 100 / 1.000 without a leading 일', () => {
    expect(hasMistake('t3-tens', '일십 층이에요')).toBe(true);
    expect(hasMistake('t3-tens', '점수가 이오 점이에요')).toBe(true);
    expect(hasMistake('t3-hundreds', '일백 원이에요')).toBe(true);
    expect(hasMistake('t3-hundreds', '오천 원예요')).toBe(true);
  });

  it('teaches 만 as 10.000 (not 십천), the grouping contrast with Vietnamese hedged "gần", and the readings [항년] [점쑤] [용똔]', () => {
    expect(hasMistake('t3-ten-thousands', '십천 원이에요')).toBe(true);
    expect(blocksText('t3-ten-thousands')).toContain('십만');
    expect(blocksText('t3-tens')).toContain('[항년]');
    expect(blocksText('t3-ten-thousands')).toContain('[용똔]');
  });

  it('teaches the irregular months 유월 and 시월, the order tháng - ngày, and 며칠 (not 몇 일)', () => {
    expect(hasMistake('t3-months', '육월이에요')).toBe(true);
    expect(hasMistake('t3-months', '십월이에요')).toBe(true);
    expect(hasMistake('t3-dates', '생일이 몇 월 몇 일이에요?')).toBe(true);
    expect(hasMistake('t3-dates', '제 생일은 오 일 오월이에요')).toBe(true);
    expect(patternOf('t3-dates')).toContain('몇 월 며칠이에요?');
  });

  it('never uses Han-Viet echoes (plan rule D10) or 오늘 / 얼마 (taught in T5 / T8) in lesson text, and keeps 합니다체 and 반말 out', () => {
    for (const slug of SLUGS) {
      expect(blocksText(slug), slug).not.toMatch(/Hán-Việt|nhất nhị|오늘|얼마|입니다|아니야/u);
    }
    for (const row of rows.filter(({ pronunciation }) => pronunciation !== undefined)) expect(blocksText(row.lessonSlug), row.id).toContain(`[${row.pronunciation}]`);
  });
});

describe('T3 manifest', () => {
  it('has unique ids (a homophone takes a meaning suffix), glosses, an example containing the word, and 43 words in 8 lessons', () => {
    expect(new Set(allVocab.map(({ id }) => id)).size).toBe(allVocab.length);
    expect(rows).toHaveLength(43);
    for (const row of rows) {
      expect(row.id, row.id).toMatch(new RegExp(`^ko:vocab:${row.romanization}(?:-[a-z]+)?$`, 'u'));
      expect(row.romanization, row.id).toMatch(/^[a-z]+$/u);
      expect(row.gloss.vi.length, row.id).toBeGreaterThan(1);
      expect(row.example.ko.replace(/ /gu, ''), row.id).toContain(row.hangul.replace(/ /gu, '').slice(0, 2));
      expect(row.hanViet, row.id).toBeUndefined();
      expect(SLUGS).toContain(row.lessonSlug);
    }
    // the two spellings that are shared with another meaning are the only repeated headwords
    const repeated = allVocab.filter(({ hangul }, index) => allVocab.findIndex((other) => other.hangul === hangul) !== index).map(({ hangul }) => hangul);
    expect(repeated).toEqual(['이']);
  });

  it('lists the eight grammar points in teaching order', () => {
    expect(t3GrammarManifest.map(({ lessonSlug }) => SLUGS.indexOf(lessonSlug))).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(t3GrammarManifest.map(({ id }) => id)).toEqual([
      'ko:grammar:t3-sino-digits', 'ko:grammar:t3-number-beon', 'ko:grammar:t3-phone-number', 'ko:grammar:t3-tens', 'ko:grammar:t3-hundreds-thousands',
      'ko:grammar:t3-ten-thousands', 'ko:grammar:t3-year-month', 'ko:grammar:t3-date',
    ]);
  });
});
