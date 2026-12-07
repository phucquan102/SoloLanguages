import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/index.ts';
import { decomposeText } from '../../src/hangul.ts';
import { hangulVocabManifest } from '../../src/content/manifest/hangul.ts';
import { romanizeSyllables } from '../../src/romanization.ts';

const h5 = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h5');
const all: Question[] = [...h5.flatMap(({ questions }) => questions), ...pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h5-'))];
const find = (id: string): Question => {
  const question = all.find((item) => item.id === id || item.id === `ko:question:${id}` || item.id === `ko:assessment:${id}`);
  if (question === undefined) throw new Error(`No question ${id}`);
  return question;
};
const accepts = (id: string, input: unknown): boolean => gradeAnswer(input, find(id)).correct;
const modeOf = (question: Question) => question.extensions?.['ko:answer-mode'];
const hangulTyped = all.filter((question): question is Extract<Question, { kind: 'typed' }> => question.kind === 'typed' && modeOf(question) === 'hangul');

describe('H5 grading regression: the spelling is the answer, in every typed form', () => {
  it('accepts every H5 answer as written, as the letters in order, with spacing, a final dot and in decomposed form', () => {
    let checked = 0;
    for (const question of hangulTyped) {
      for (const answer of question.acceptedAnswers) {
        for (const input of [answer, decomposeText(answer), ` ${answer} `, `${answer}.`, answer.normalize('NFD'), answer.replace(/ /gu, '')]) {
          expect(gradeAnswer(input, question).correct, `${question.id} ${JSON.stringify(input)}`).toBe(true);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(150);
  });

  it('rejects the pronunciation written as if it were the spelling, the bracketed reading and the RR, for every word with a sound change', () => {
    const pairs: Record<string, string> = {
      'h5-liaison-write-korean': '한구거', 'h5-liaison-listen-music': '으막', 'h5-h-weak-spell-joayo': '조아요', 'h5-h-weak-spell-mani': '마니',
      'h5-nasal-chunks-spell-thanks': '감사함니다', 'h5-nasal-chunks-spell-sorry': '죄송함니다', 'h5-dictation-listen-korean': '한구거',
      'h5-dictation-listen-many': '마니', 'h5-dictation-listen-thanks': '감사함니다', 'h5-sentence-reading-spell-flower': '꼬치에요',
      'h5-sentence-reading-spell-formal': '채김니다', 'h5-day14-a-spell-night-is': '바미에요', 'h5-day14-b-spell-music-is': '으마기에요',
    };
    for (const [id, reading] of Object.entries(pairs)) {
      const question = find(id);
      if (question.kind !== 'typed') throw new Error(id);
      expect(accepts(id, question.acceptedAnswers[0]), id).toBe(true);
      for (const input of [reading, `[${reading}]`, decomposeText(reading)]) expect(accepts(id, input), `${id} ${input}`).toBe(false);
      const rr = romanizeSyllables(question.acceptedAnswers[0]!.replace(/ /gu, ''));
      for (const input of [rr, rr.toUpperCase()]) expect(accepts(id, input), `${id} ${input}`).toBe(false);
    }
  });

  it('rejects the pronunciation spelling of every manifest word that has one when used as the answer to its dictation or spelling item', () => {
    for (const row of hangulVocabManifest.filter(({ unitId, pronunciation }) => unitId === 'ko:unit:h5' && pronunciation !== undefined)) {
      for (const question of hangulTyped.filter(({ acceptedAnswers }) => acceptedAnswers[0] === row.hangul)) {
        expect(gradeAnswer(row.pronunciation!, question).correct, `${question.id} ${row.pronunciation}`).toBe(false);
      }
    }
  });
});

describe('H5 grading regression: neighbours of the sound-change spellings are different answers', () => {
  it('rejects the missing, swapped and extra patchim around the liaison and ㅎ words', () => {
    for (const input of ['한구어', '한국', '한궉어', '항국어', '한굮어', '한국거', '한 국어']) {
      if (input === '한 국어') expect(accepts('h5-liaison-write-korean', input)).toBe(true); // spacing is ignored in hangul mode
      else expect(accepts('h5-liaison-write-korean', input), input).toBe(false);
    }
    for (const input of ['조아요', '좋하요', '졸아요', '좋아', '조하요', '좋아오']) expect(accepts('h5-h-weak-spell-joayo', input), input).toBe(false);
    for (const input of ['마니', '만이', '많히', '맣이', '마이', '많']) expect(accepts('h5-h-weak-spell-mani', input), input).toBe(false);
    for (const input of ['음악', '으막', '음아', '음앜', '으악']) expect(accepts('h5-liaison-listen-music', input), input).toBe(input === '음악');
  });

  it('keeps the -ㅂ니다 chunk apart from its reading: 합니다 is not 함니다 or 한니다', () => {
    for (const input of ['감사합니다', 'ㄱㅏㅁㅅㅏㅎㅏㅂㄴㅣㄷㅏ']) expect(accepts('h5-nasal-chunks-spell-thanks', input), input).toBe(true);
    for (const input of ['감사함니다', '감사한니다', '감사합니', '감사하니다', '감사합니다다', '감자합니다']) expect(accepts('h5-nasal-chunks-spell-thanks', input), input).toBe(false);
    for (const input of ['입니다', 'ㅇㅣㅂㄴㅣㄷㅏ']) expect(accepts('ko:assessment:h5-day14-b-listen-is', input), input).toBe(true);
    for (const input of ['임니다', '인니다', '입니', '일니다', '있니다']) expect(accepts('ko:assessment:h5-day14-b-listen-is', input), input).toBe(false);
    for (const input of ['옷이', 'ㅇㅗㅅㅇㅣ']) expect(accepts('ko:assessment:h5-day14-b-listen-clothes-and', input), input).toBe(true);
    for (const input of ['오시', '옫이', '옷의', '옷', '옺이', '[오시]']) expect(accepts('ko:assessment:h5-day14-b-listen-clothes-and', input), input).toBe(false);
  });

  it('keeps the order and spelling of two- and three-word answers, with spacing optional', () => {
    const id = 'ko:assessment:h5-day12-a-type-music-korean';
    for (const input of ['음악 한국어', '음악한국어', 'ㅇㅡㅁㅇㅏㄱ ㅎㅏㄴㄱㅜㄱㅇㅓ']) expect(accepts(id, input), input).toBe(true);
    for (const input of ['한국어 음악', '으막 한구거', '음악', '음악 한국', '음악 고양이']) expect(accepts(id, input), input).toBe(false);
    for (const input of ['안녕하세요 네', '안녕하세요네']) expect(accepts('ko:assessment:h5-day14-review-h5-type-hello-yes', input), input).toBe(true);
    for (const input of ['네 안녕하세요', '안녕하세요', '안녕하세요 니', '안녕히 계세요 네']) expect(accepts('ko:assessment:h5-day14-review-h5-type-hello-yes', input), input).toBe(false);
    for (const input of ['안녕히 계세요', '안녕히계세요']) expect(accepts('h5-greetings-type-leaving', input), input).toBe(true);
    for (const input of ['안녕히 가세요', '안녕하세요', '안녕히 계세', 'annyeonghi gyeseyo']) expect(accepts('h5-greetings-type-leaving', input), input).toBe(false);
  });
});

describe('H5 grading regression: single-letter and choice answers', () => {
  it('accepts the moving or silent letter in compatibility, lead or tail form and rejects its neighbours', () => {
    for (const input of ['ㄱ', 'ᆨ', 'ᄀ', ' ㄱ ']) expect(accepts('h5-liaison-letter-slide', input), JSON.stringify(input)).toBe(true);
    for (const input of ['ㅋ', 'ㄲ', 'ㄱㄱ', '국', 'g', '']) expect(accepts('h5-liaison-letter-slide', input), JSON.stringify(input)).toBe(false);
    for (const input of ['ㅎ', 'ᇂ']) expect(accepts('h5-h-weak-letter-silent', input), input).toBe(true);
    for (const input of ['ㅈ', 'ㅇ', 'ㄶ', 'ㅎㅎ', '좋']) expect(accepts('h5-h-weak-letter-silent', input), input).toBe(false);
    for (const input of ['ㅂ', 'ᆸ']) expect(accepts('h5-nasal-chunks-letter-written', input), input).toBe(true);
    for (const input of ['ㅁ', 'ㅍ', 'ㅃ', '합']) expect(accepts('h5-nasal-chunks-letter-written', input), input).toBe(false);
  });

  it('grades every choice question of the unit by option index only', () => {
    let checked = 0;
    for (const question of all) {
      if (question.kind !== 'choice') continue;
      expect(gradeAnswer(question.correctIndex, question).correct, question.id).toBe(true);
      for (const input of [(question.correctIndex + 1) % 3, (question.correctIndex + 2) % 3, String(question.options[question.correctIndex]), null, undefined]) {
        expect(gradeAnswer(input, question).correct, `${question.id} ${String(input)}`).toBe(false);
      }
      checked += 1;
    }
    expect(checked).toBeGreaterThan(30);
  });
});
