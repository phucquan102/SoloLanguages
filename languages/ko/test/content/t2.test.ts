import { describe, expect, it } from 'vitest';
import pack from '../../src/content/index.ts';
import { schedule } from '../../src/content/topik1/u2.ts';
import { t2GrammarManifest, topik1VocabManifest as allVocab } from '../../src/content/manifest/topik1.ts';
import { registerTopikSuite } from './topik-suite.ts';
import { textOf } from './unit-suite.ts';

const rows = allVocab.filter(({ unitId }) => unitId === 'ko:unit:t2');
const SLUGS = ['t2-this-that', 't2-what-is-this', 't2-determiner', 't2-not', 't2-subject-topic', 't2-possessive', 't2-exist', 't2-my-things'];
/** Written particle and ending forms taught up to the end of each lesson (cumulative, T1 forms included). */
const T1_FORMS = ['이에요', '예요', '은', '는', '이'];
const AFTER_NOT = [...T1_FORMS, '가'];
const AFTER_SUBJECT = [...AFTER_NOT, '제가', '누가'];
const AFTER_POSSESSIVE = [...AFTER_SUBJECT, '의'];

registerTopikSuite({
  name: 'T2', unitId: 'ko:unit:t2', slugs: SLUGS, schedule, days: [5, 6, 7, 8], wordCount: 46,
  vocabRows: rows, earlierRows: allVocab.filter(({ unitId }) => unitId === 'ko:unit:t1'), grammarRows: t2GrammarManifest,
  formsAfter: {
    't2-this-that': T1_FORMS, 't2-what-is-this': T1_FORMS, 't2-determiner': T1_FORMS, 't2-not': AFTER_NOT, 't2-subject-topic': AFTER_SUBJECT,
    't2-possessive': AFTER_POSSESSIVE, 't2-exist': AFTER_POSSESSIVE, 't2-my-things': AFTER_POSSESSIVE,
  },
  wrongForms: ['이예요', '에요', '아니예요'], names: ['민수', '지은', '수진', '김', '안', '마이', '린'],
  skills: {
    't2-this-that': 'grammar', 't2-what-is-this': 'grammar', 't2-determiner': 'grammar', 't2-not': 'grammar', 't2-subject-topic': 'grammar',
    't2-possessive': 'grammar', 't2-exist': 'grammar', 't2-my-things': 'writing',
  },
  checkpoint: { day: 8, counts: [4, 4, 12], reviews: [['Ôn ngày 5', 3], ['Ôn ngày 6', 3], ['Ôn ngày 7', 3], ['Ôn T1', 3]] },
  dailyDays: [5, 6, 7], unitFile: 'languages/ko/src/content/topik1/u2.ts', noDialogueLessons: ['t2-this-that'],
});

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:t2');
const lesson = (slug: string) => lessons.find(({ id }) => id === `ko:lesson:${slug}`)!;
const blocksText = (slug: string) => lesson(slug).blocks.flatMap((block) => textOf(block)).join(' ');
const patternOf = (slug: string) => (lesson(slug).blocks.find((block) => block.kind === 'explanation') as { pattern: string }).pattern;
const hasMistake = (slug: string, wrong: string) => lesson(slug).blocks.some((block) => block.kind === 'mistake' && block.wrong === wrong);

describe('T2 teaching content', () => {
  it('teaches 이것/그것/저것 by distance (near the speaker, near the listener, far from both) with 은 after the patchim ㅅ, and 이것 = 이 + 것', () => {
    const text = blocksText('t2-this-that');
    expect(text).toContain('gần người nghe');
    expect(text).toContain('xa cả hai');
    expect(patternOf('t2-this-that')).toContain('이것/그것/저것 + 은');
    expect(hasMistake('t2-this-that', '이것은 가방이에요')).toBe(true);
    expect(blocksText('t2-determiner')).toContain('이것 = 이 + 것');
  });

  it('teaches 뭐예요? as a question word that is not answered with 네/아니요, and the spelling 뭐예요 (not 뭐에요)', () => {
    expect(hasMistake('t2-what-is-this', '이것은 뭐에요')).toBe(true);
    expect(hasMistake('t2-what-is-this', '이것은 뭐예요? 네, 우산이에요.')).toBe(true);
    expect(blocksText('t2-what-is-this')).toContain('이게 뭐예요');
  });

  it('fulfils the T1 promise: 이 / 그 / 저 before a noun, linked back to 이 사람, with the Vietnamese order contrast and the 저 (tôi) / 저 (kia) homonym', () => {
    const text = blocksText('t2-determiner');
    expect(text).toContain('이 사람');
    expect(text).toContain('TRƯỚC');
    expect(text).toContain('“kia”');
    expect(hasMistake('t2-determiner', '책 이는 한국어 책이에요')).toBe(true);
    expect(allVocab.find(({ id }) => id === 'ko:vocab:jeo')?.note).toContain('kia');
  });

  it('teaches 아니에요 with 이/가 chosen by patchim, the topic keeping 은/는, and the standard spelling (not 아니예요)', () => {
    expect(patternOf('t2-not')).toBe('N이 (có patchim) / N가 (không có patchim) + 아니에요');
    expect(hasMistake('t2-not', '이것은 책이 아니예요')).toBe(true);
    expect(hasMistake('t2-not', '이것은 책가 아니에요')).toBe(true);
    expect(blocksText('t2-not')).toContain('이것은 책이 아니에요');
  });

  it('contrasts topic 은/는 with subject 이/가 with a reason, hedges the nuance, and teaches 제가 / 누가 as fixed forms', () => {
    const text = blocksText('t2-subject-topic');
    expect(text).toContain('Vì sao');
    expect(text).toContain('gần với');
    expect(hasMistake('t2-subject-topic', '저가 학생이에요')).toBe(true);
    expect(hasMistake('t2-subject-topic', '누구가 학생이에요?')).toBe(true);
    expect(patternOf('t2-subject-topic')).toContain('제가');
  });

  it('teaches N의 N with the owner first, 제 = 저의, and the spoken [에] reading of 의', () => {
    const text = blocksText('t2-possessive');
    expect(text).toContain('[에]');
    expect(text).toContain('저의');
    expect(hasMistake('t2-possessive', '이것은 책의 선생님이에요')).toBe(true);
    expect(hasMistake('t2-possessive', '이것은 제의 책이에요')).toBe(true);
  });

  it('teaches 있어요 / 없어요 with 이/가, 없어요 (never 아니에요) for "không có", and the readings [이써요] / [업써요]', () => {
    const text = blocksText('t2-exist');
    expect(text).toContain('[이써요]');
    expect(text).toContain('[업써요]');
    expect(hasMistake('t2-exist', '책이 아니에요')).toBe(true);
    expect(hasMistake('t2-exist', '우산가 있어요')).toBe(true);
  });

  it('keeps 합니다체 and 반말 out of every lesson text and gives every reading of a unit word in the tip of its lesson', () => {
    for (const slug of SLUGS) expect(blocksText(slug), slug).not.toMatch(/입니다|이야 |아니야|당신/u);
    for (const row of rows.filter(({ pronunciation }) => pronunciation !== undefined)) {
      expect(row.pronunciation, row.id).not.toBe(row.hangul);
      expect(blocksText(row.lessonSlug), row.id).toContain(`[${row.pronunciation}]`);
    }
  });
});

describe('T2 manifest', () => {
  it('has unique ids of the form ko:vocab:<rr>, unique headwords in the unit, glosses, an example that contains the word, and 46 words in 8 lessons', () => {
    expect(new Set(allVocab.map(({ id }) => id)).size).toBe(allVocab.length);
    expect(new Set(rows.map(({ hangul }) => hangul)).size).toBe(rows.length);
    expect(rows).toHaveLength(46);
    for (const row of rows) {
      expect(row.id, row.id).toBe(`ko:vocab:${row.romanization}`);
      expect(row.romanization, row.id).toMatch(/^[a-z]+$/u);
      expect(row.gloss.vi.length, row.id).toBeGreaterThan(1);
      expect(row.example.ko.replace(/ /gu, ''), row.id).toContain(row.hangul.replace(/ /gu, '').slice(0, 2));
      expect(row.hanViet, row.id).toBeUndefined();
      expect(SLUGS).toContain(row.lessonSlug);
    }
  });

  it('lists the seven grammar points of the plan in teaching order', () => {
    expect(t2GrammarManifest.map(({ id }) => id)).toEqual([
      'ko:grammar:t2-igeot-geugeot-jeogeot', 'ko:grammar:t2-mwoyeyo', 'ko:grammar:t2-i-geu-jeo-noun', 'ko:grammar:t2-i-ga-anieyo', 'ko:grammar:t2-subject-vs-topic',
      'ko:grammar:t2-possessive-ui', 'ko:grammar:t2-isseoyo-eopseoyo',
    ]);
    expect(t2GrammarManifest.map(({ lessonSlug }) => SLUGS.indexOf(lessonSlug))).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});
