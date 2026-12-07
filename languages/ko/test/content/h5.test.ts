import { describe, expect, it } from 'vitest';
import type { LessonBlock, Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { schedule } from '../../src/content/hangul/h5.ts';
import { taughtJamoAfter as h3Letters } from '../../src/content/hangul/h3.ts';
import { hangulVocabManifest } from '../../src/content/manifest/hangul.ts';
import { decomposeText } from '../../src/hangul.ts';
import { romanizeSyllables } from '../../src/romanization.ts';
import { pronounce, pronounceWord } from '../fixtures/liaison.ts';
import { blocksOf, hangulOf, listeningOf, modeOf, registerUnitSuite, textOf, ticks, vi } from './unit-suite.ts';

const SLUGS = ['h5-liaison', 'h5-h-weak', 'h5-nasal-chunks', 'h5-greetings', 'h5-sentence-reading', 'h5-dictation'];
const ALL_LETTERS = h3Letters['h3-ui']!;

registerUnitSuite({
  name: 'H5', unitId: 'ko:unit:h5', slugs: SLUGS, schedule, days: [12, 13, 14], wordCount: 13, lessonsBefore: 23,
  lettersAfter: Object.fromEntries(SLUGS.map((slug) => [slug, ALL_LETTERS])),
  noNewWordLessons: ['h5-sentence-reading', 'h5-dictation'],
  readingOf: (text) => text.includes('+') ? undefined : blocksOf(text).map(pronounceWord).join(' '),
  rrFromReading: true,
  checkpoint: { day: 14, counts: [4, 4, 12], reviews: [['Ôn H1:', 2], ['Ôn H2:', 2], ['Ôn H3:', 2], ['Ôn H4:', 3], ['Ôn H5:', 3]] },
  dailyDays: [12, 13], unitFile: 'languages/ko/src/content/hangul/h5.ts',
});

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h5');
const lesson = (slug: string) => lessons.find(({ id }) => id === `ko:lesson:${slug}`)!;
const assessments = pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h5-'));
const practice = lessons.flatMap(({ questions }) => questions);
const all: Question[] = [...practice, ...assessments];
const blocksText = (slug: string) => lesson(slug).blocks.flatMap((block) => textOf(block)).join(' ');
const tips = (slug: string) => lesson(slug).blocks.filter((block): block is Extract<LessonBlock, { kind: 'tip' }> => block.kind === 'tip');
const examplesOf = (slug: string) => lesson(slug).blocks.filter((block): block is Extract<LessonBlock, { kind: 'example' }> => block.kind === 'example');
const words = hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h5');

describe('the independent pronouncer used by the H5 checks', () => {
  it('reads the taught sound changes and leaves everything else alone', () => {
    const cases: Record<string, string> = {
      한국어: '한구거', 음악: '으막', 옷이: '오시', 꽃이: '꼬치', 고양이: '고양이', 좋아요: '조아요', 많이: '마니', 괜찮아요: '괜차나요',
      감사합니다: '감사함니다', 죄송합니다: '죄송함니다', 합니다: '함니다', 입니다: '임니다', 책입니다: '채김니다', 음악입니다: '으마김니다',
      안녕하세요: '안녕하세요', 아니요: '아니요', 집이에요: '지비에요', 물이에요: '무리에요', 책: '책', 산: '산',
    };
    for (const [spelling, reading] of Object.entries(cases)) expect(pronounceWord(spelling), spelling).toBe(reading);
    expect(pronounce('네, 좋아요.')).toBe('네, 조아요.');
  });
});

describe('H5 teaching content', () => {
  it('teaches liaison as a pattern: a final moves to the silent ㅇ, keeps its own letter, and ㅇ final does not move; written form and [reading] are shown apart', () => {
    const text = blocksText('h5-liaison');
    expect(text).toContain('trượt sang chỗ của ㅇ');
    expect(text).toContain('patchim giữ đúng chữ của nó');
    expect(text).toContain('patchim ㅇ (ng) không trượt');
    expect(text).toContain('dạng viết');
    expect(text).toContain('[ngoặc vuông]');
    expect(tips('h5-liaison').find(({ variant }) => variant === 'pattern')!.text['vi']).toContain('Chỉ patchim ㅇ (ng) là ngoại lệ');
    const examples = examplesOf('h5-liaison');
    expect(examples.map(({ text: sample }) => sample)).toEqual(['음악', '한국어', '옷이', '꽃이', '고양이']);
    expect(examples.map(({ transcription }) => transcription!.slice(0, transcription!.indexOf(']') + 1))).toEqual(['[으막]', '[한구거]', '[오시]', '[꼬치]', '[고양이]']);
  });

  it('teaches the silent ㅎ and the ㄴ of ㄶ moving, with 읽다-type liaison left for later', () => {
    const text = blocksText('h5-h-weak');
    expect(text).toContain('ㅎ trở thành âm câm');
    expect(text).toContain('ㅎ câm, còn ㄴ trượt');
    expect(text).toContain('ㅎ im, ㄴ đi');
    expect(examplesOf('h5-h-weak').map(({ transcription }) => transcription!.slice(0, transcription!.indexOf(']') + 1))).toEqual(['[조아요]', '[마니]', '[괜차나요]', '[조아 노아]']);
    expect(lesson('h5-h-weak').blocks.some((block) => block.kind === 'mistake' && block.right.includes('[조아요]'))).toBe(true);
  });

  it('teaches -ㅂ니다 only as a chunk, with a short formal / polite note and no general nasalisation rule', () => {
    const text = blocksText('h5-nasal-chunks');
    expect(text).toContain('chỉ học cụm này, không học quy luật chung');
    expect(text).toContain('trang trọng');
    expect(text).toContain('-아요/어요');
    expect(tips('h5-nasal-chunks').find(({ variant }) => variant === 'pattern')!.text['vi']).toContain('ㅂ + 니 → [ㅁ니]');
    // Nothing else is nasalised in H5: no other final ㅂ ㄱ ㄷ before ㄴ or ㅁ in a learner text, apart from the -ㅂ니다 chunk.
    const texts = [...lessons.flatMap(({ blocks, questions }) => [...blocks.flatMap(textOf), ...questions.flatMap((q) => [...textOf(q.prompt), ...(q.kind === 'choice' ? q.options.flatMap(textOf) : q.acceptedAnswers)])]), ...assessments.flatMap((q) => [...textOf(q.prompt), ...(q.kind === 'choice' ? q.options.flatMap(textOf) : q.acceptedAnswers)])];
    for (const token of texts.flatMap((text) => text.match(/[가-힣]+/gu) ?? [])) {
      for (let index = 0; index + 1 < token.length; index += 1) {
        const here = decomposeText(token[index]!);
        const next = decomposeText(token[index + 1]!);
        if (here.length === 3 && 'ㄱㄷㅂ'.includes(here[2]!) && 'ㄴㅁ'.includes(next[0]!)) expect(token.endsWith('니다') && here[2] === 'ㅂ', `${token} needs a nasal change that is not taught`).toBe(true);
      }
    }
  });

  it('teaches the greetings as fixed chunks with when-to-use notes: who leaves says 계세요, who stays says 가세요', () => {
    const text = blocksText('h5-greetings');
    expect(text).toContain('người ở lại nói 안녕히 가세요');
    expect(text).toContain('người đi nói 안녕히 계세요');
    expect(text).toContain('lịch sự');
    expect(text).toContain('trang trọng');
    for (const id of ['annyeonghaseyo', 'annyeonghigaseyo', 'annyeonghigyeseyo', 'ne', 'aniyo']) expect(lesson('h5-greetings').vocabIds).toContain(`ko:vocab:${id}`);
    expect(lesson('h5-greetings').blocks.some((block) => block.kind === 'mistake')).toBe(true);
  });

  it('gives every H5 spelling that changes in speech a different [reading] (and keeps the spelling elsewhere)', () => {
    for (const row of words) expect(row.pronunciation === undefined, row.id).toBe(pronounce(row.hangul) === row.hangul);
    const changed = words.filter(({ pronunciation }) => pronunciation !== undefined).map(({ hangul }) => hangul);
    expect(changed).toEqual(['음악', '한국어', '좋아요', '괜찮아요', '많이', '감사합니다', '죄송합니다']);
  });
});

describe('H5 dictation and its non-audio fallback', () => {
  const typedListening = all.filter((question): question is Extract<Question, { kind: 'typed' }> => question.kind === 'typed' && question.stimulus !== undefined);

  it('types dictation in hangul mode: the spoken text is the answer, the prompt names the meaning, and the fallback gives the reading in RR without any Hangul', () => {
    expect(typedListening.length).toBeGreaterThanOrEqual(6);
    for (const question of typedListening) {
      const spec = listeningOf(question)!;
      expect(modeOf(question), question.id).toBe('hangul');
      expect(question.acceptedAnswers, question.id).toEqual([spec.speak]);
      expect(vi(question.prompt), question.id).toContain('(nghĩa:');
      expect(hangulOf(spec.fallback['vi']!), question.id).toEqual([]);
      expect(vi(question.prompt), question.id).not.toContain(question.acceptedAnswers[0]!);
    }
  });

  it('shows the READING in the fallback of a word that changes in speech, not its spelling RR', () => {
    for (const question of all.filter((item) => item.stimulus !== undefined)) {
      const spec = listeningOf(question)!;
      const shown = ticks(spec.fallback['vi']).join('');
      expect(shown, question.id).toBe(romanizeSyllables(pronounceWord(spec.speak)));
    }
    const spelled = typedListening.find(({ stimulus }) => stimulus?.text === '한국어')!;
    expect(ticks(listeningOf(spelled)!.fallback['vi']).join('')).toBe('hangugeo');
    expect(romanizeSyllables('한국어')).not.toBe('hangugeo');
  });

  it('spells every dictation from a word that does not rely on ㅐ ㅔ ㅒ ㅖ ㅙ ㅞ ㅚ (guide D18) and speaks one word', () => {
    for (const question of typedListening) {
      expect(decomposeText(question.acceptedAnswers[0]!), question.id).not.toMatch(/[ㅐㅔㅒㅖㅙㅞㅚ]/u);
      expect(question.stimulus!.text, question.id).toMatch(/^[가-힣]+$/u);
    }
  });

  it('keeps the spaced chunks 안녕히 가세요 / 안녕히 계세요 out of listening and tests them by meaning and use', () => {
    for (const question of all.filter((item) => item.stimulus !== undefined)) expect(question.stimulus!.text).not.toContain(' ');
    expect(all.some((question) => question.kind === 'choice' && question.options.some((option) => option === '안녕히 가세요'))).toBe(true);
  });
});

describe('H5 stage test (D14)', () => {
  const test = pack.tests!.find(({ id }) => id === 'ko:test:h5-day14')!;
  const questions = test.questionIds.map((id) => pack.assessments.find((question) => question.id === id)!);
  const unitOf = (id: string): string => hangulVocabManifest.find((row) => row.id === id)!.unitId;

  it('has 20 questions that sample all five Hangul units, with a pass ratio of 0.85 and a Hangul stage-test title', () => {
    expect(test.kind).toBe('unit');
    expect(test.passRatio).toBe(0.85);
    expect(questions).toHaveLength(20);
    const units = new Set(questions.flatMap(({ vocabIds }) => (vocabIds ?? []).map(unitOf)));
    expect([...units].sort()).toEqual(['ko:unit:h1', 'ko:unit:h2', 'ko:unit:h3', 'ko:unit:h4', 'ko:unit:h5']);
    expect(pack.quests.find(({ id }) => id === 'ko:quest:h5-day14-test')!.titles['vi']).toContain('Bài kiểm tra cuối Hangul');
  });

  it('weights review across the stage: 2 + 2 + 2 + 3 + 3 and every review prompt names its unit', () => {
    const reviews = questions.filter(({ category }) => category === 'review').map(({ prompt }) => vi(prompt));
    expect(reviews).toHaveLength(12);
    for (const [prefix, count] of [['Ôn H1:', 2], ['Ôn H2:', 2], ['Ôn H3:', 2], ['Ôn H4:', 3], ['Ôn H5:', 3]] as const) {
      expect(reviews.filter((prompt) => prompt.startsWith(prefix)), prefix).toHaveLength(count);
    }
  });

  it('recycles H4 words that need a second revisit: the D10 words and the double-final words reach D12-D14', () => {
    const revisits = [...lessons.flatMap(({ reviewVocabIds }) => reviewVocabIds ?? []), ...schedule.flatMap(({ test: row }) => row.reviewVocabIds)];
    for (const slug of ['ot', 'kkot', 'bak', 'ap', 'nat', 'bueok', 'mul', 'mal', 'bal', 'eopda', 'manta']) {
      expect(revisits.filter((id) => id === `ko:vocab:${slug}`).length, slug).toBeGreaterThanOrEqual(slug === 'eopda' || slug === 'manta' ? 2 : 1);
    }
  });
});
