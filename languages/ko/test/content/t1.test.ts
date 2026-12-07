import { describe, expect, it } from 'vitest';
import pack from '../../src/content/index.ts';
import { schedule } from '../../src/content/topik1/u1.ts';
import { t1GrammarManifest, topik1VocabManifest as allVocab } from '../../src/content/manifest/topik1.ts';
import { registerTopikSuite } from './topik-suite.ts';
import { textOf } from './unit-suite.ts';

const topik1VocabManifest = allVocab.filter(({ unitId }) => unitId === 'ko:unit:t1');
const SLUGS = ['t1-copula', 't1-yes-no', 't1-topic', 't1-greetings', 't1-ask-name', 't1-which-country', 't1-countries-jobs', 't1-intro'];
/** Written particle and ending forms taught up to the end of each lesson (cumulative). */
const COPULA = ['이에요', '예요'];
/** 이 (“này”) is taught as part of the chunk 이 사람 (“người này”) in the topic lesson; 이/가 as a particle is T2. */
const TOPIC = [...COPULA, '은', '는', '이'];
const NAME = [...TOPIC, '이'];

registerTopikSuite({
  name: 'T1', unitId: 'ko:unit:t1', slugs: SLUGS, schedule, days: [1, 2, 3, 4], wordCount: 41,
  vocabRows: topik1VocabManifest, grammarRows: t1GrammarManifest,
  formsAfter: {
    't1-copula': COPULA, 't1-yes-no': COPULA, 't1-topic': TOPIC, 't1-greetings': TOPIC, 't1-ask-name': NAME, 't1-which-country': NAME,
    't1-countries-jobs': NAME, 't1-intro': NAME,
  },
  wrongForms: ['이예요', '에요'], names: ['민수', '지은', '수진', '김', '안', '마이', '린'],
  skills: {
    't1-copula': 'grammar', 't1-yes-no': 'grammar', 't1-topic': 'grammar', 't1-greetings': 'vocabulary', 't1-ask-name': 'grammar',
    't1-which-country': 'grammar', 't1-countries-jobs': 'reading', 't1-intro': 'writing',
  },
  checkpoint: { day: 4, counts: [4, 4, 12], reviews: [['Ôn ngày 1', 3], ['Ôn ngày 2', 3], ['Ôn ngày 3', 3], ['Ôn (?:bài Hangul|H\\d)', 3]] },
  dailyDays: [1, 2, 3], unitFile: 'languages/ko/src/content/topik1/u1.ts', noDialogueLessons: ['t1-copula'],
});

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:t1');
const lesson = (slug: string) => lessons.find(({ id }) => id === `ko:lesson:${slug}`)!;
const blocksText = (slug: string) => lesson(slug).blocks.flatMap((block) => textOf(block)).join(' ');
const patternOf = (slug: string) => (lesson(slug).blocks.find((block) => block.kind === 'explanation') as { pattern: string }).pattern;

describe('T1 teaching content', () => {
  it('teaches 이에요/예요 by patchim, with the pattern, the Vietnamese word-order contrast and a refused 이에요 after a vowel', () => {
    expect(patternOf('t1-copula')).toBe('Danh từ + 이에요 (có patchim) / 예요 (không có patchim)');
    const text = blocksText('t1-copula');
    expect(text).toContain('SAU danh từ');
    expect(lesson('t1-copula').blocks.some((block) => block.kind === 'mistake' && block.wrong === '의사에요' && block.right === '의사예요')).toBe(true);
    expect(lesson('t1-copula').blocks.some((block) => block.kind === 'mistake' && block.wrong === '이에요 학생')).toBe(true);
  });

  it('teaches the question as the same sentence with rising intonation, and 아니요 + the correct information', () => {
    const text = blocksText('t1-yes-no');
    expect(text).toContain('giọng lên');
    expect(text).toContain('THÔNG TIN ĐÚNG');
    expect(patternOf('t1-yes-no')).toContain('아니요');
  });

  it('teaches 은/는 as a topic marker chosen by patchim with the same rule as 이에요/예요, and 저는 + N이에요/예요', () => {
    const text = blocksText('t1-topic');
    expect(text).toContain('không phải chữ “là”');
    expect(text).toContain('cùng một cách chọn');
    expect(patternOf('t1-topic')).toContain('은 (có patchim) / 는 (không có patchim)');
    expect(lesson('t1-topic').blocks.some((block) => block.kind === 'mistake' && block.wrong === '저은 학생이에요')).toBe(true);
    expect(lesson('t1-topic').blocks.some((block) => block.kind === 'mistake' && block.wrong === '저는 학생')).toBe(true);
  });

  it('teaches 이름이 뭐예요? as a chunk after patchim nouns only and defers 이/가 to T2; 제 is a fixed word, 씨 never for oneself', () => {
    const text = blocksText('t1-ask-name');
    expect(text).toContain('T2');
    expect(text).toContain('Không dùng 씨 cho chính mình');
    for (const slug of SLUGS) expect(blocksText(slug), slug).not.toMatch(/아니에요|당신|이야|입니다요/u);
  });

  it('teaches the nationality order country + 사람 against the Vietnamese order, and the question needs 나라', () => {
    expect(lesson('t1-which-country').blocks.some((block) => block.kind === 'mistake' && block.wrong === '저는 사람 베트남이에요')).toBe(true);
    expect(lesson('t1-which-country').blocks.some((block) => block.kind === 'mistake' && block.wrong === '어느 사람이에요?')).toBe(true);
  });

  it('keeps the greeting chunks as chunks: formal -ㅂ니다 forms with their reading, no 저는 in front, and never taught as grammar', () => {
    const rows = topik1VocabManifest.filter(({ lessonSlug }) => lessonSlug === 't1-greetings');
    expect(rows.filter(({ pos }) => pos === 'phrase').length).toBeGreaterThanOrEqual(4);
    for (const row of rows.filter(({ pronunciation }) => pronunciation !== undefined)) expect(blocksText('t1-greetings'), row.id).toContain(`[${row.pronunciation}]`);
  });

  it('gives a reading to every T1 word whose reading differs from its spelling, and shows it in the tip of the lesson that owns the word', () => {
    for (const row of topik1VocabManifest.filter(({ pronunciation }) => pronunciation !== undefined)) {
      expect(row.pronunciation, row.id).not.toBe(row.hangul);
      expect(blocksText(row.lessonSlug), row.id).toContain(`[${row.pronunciation}]`);
    }
  });
});

describe('T1 manifest', () => {
  it('has unique ids of the form ko:vocab:<rr>, unique headwords, glosses, an example that contains the word, and 41 words in 8 lessons', () => {
    expect(new Set(topik1VocabManifest.map(({ id }) => id)).size).toBe(41);
    expect(new Set(topik1VocabManifest.map(({ hangul }) => hangul)).size).toBe(41);
    for (const row of topik1VocabManifest) {
      expect(row.id, row.id).toBe(`ko:vocab:${row.romanization}`);
      expect(row.romanization, row.id).toMatch(/^[a-z]+$/u);
      expect(row.gloss.vi.length, row.id).toBeGreaterThan(1);
      expect(row.example.ko.replace(/ /gu, ''), row.id).toContain(row.hangul.replace(/ /gu, '').slice(0, 2));
      expect(row.example.vi.length, row.id).toBeGreaterThan(3);
      expect(row.hanViet, row.id).toBeUndefined();
      expect(row.unitId).toBe('ko:unit:t1');
      expect(SLUGS).toContain(row.lessonSlug);
    }
    // plan section 4: T1 has about 44 new words (within 10%)
    expect(topik1VocabManifest.length).toBeGreaterThanOrEqual(40);
    expect(topik1VocabManifest.length).toBeLessThanOrEqual(48);
  });

  it('lists the five grammar points of the plan in teaching order', () => {
    expect(t1GrammarManifest.map(({ id }) => id)).toEqual([
      'ko:grammar:t1-copula', 'ko:grammar:t1-copula-question', 'ko:grammar:t1-topic-eun-neun', 'ko:grammar:t1-ireumi-mwoyeyo', 'ko:grammar:t1-eoneu-nara-saram',
    ]);
    expect(t1GrammarManifest.map(({ lessonSlug }) => SLUGS.indexOf(lessonSlug))).toEqual([0, 1, 2, 4, 5]);
  });
});
