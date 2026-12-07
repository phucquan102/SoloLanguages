import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/index.ts';
import { composeJamo, decomposeText } from '../../src/hangul.ts';
import { romanizeSyllables } from '../../src/romanization.ts';

const h4 = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h4');
const all: Question[] = [...h4.flatMap(({ questions }) => questions), ...pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h4-'))];
const find = (id: string): Question => {
  const question = all.find((item) => item.id === id || item.id === `ko:question:${id}` || item.id === `ko:assessment:${id}`);
  if (question === undefined) throw new Error(`No question ${id}`);
  return question;
};
const accepts = (id: string, input: unknown): boolean => gradeAnswer(input, find(id)).correct;
const modeOf = (question: Question) => question.extensions?.['ko:answer-mode'];
const hangulTyped = all.filter((question): question is Extract<Question, { kind: 'typed' }> => question.kind === 'typed' && modeOf(question) === 'hangul');
const FINALS = 'ㄱㄲㅋㄴㄷㅅㅆㅈㅊㅌㅍㅎㄹㅁㅂㅇ';

describe('H4 grading regression: batchim answers typed as jamo sequences (hangul mode)', () => {
  it('accepts every batchim answer of the unit as its block, as the letters in order and with spacing and a final dot', () => {
    let checked = 0;
    for (const question of hangulTyped) {
      for (const answer of question.acceptedAnswers) {
        for (const input of [answer, decomposeText(answer), ` ${answer} `, `${answer}.`, answer.normalize('NFD'), answer.replace(/ /gu, '')]) {
          expect(gradeAnswer(input, question).correct, `${question.id} ${JSON.stringify(input)}`).toBe(true);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(200);
  });

  it('composes a device keyboard sequence into the block: ㅇㅏㅍ is 앞, ㅂㅏㄲ is 밖, ㅂㅜㅇㅓㅋ is 부엌, ㅂ then ㅅ is ㅄ', () => {
    for (const input of ['앞', 'ㅇㅏㅍ', 'ㅇㅏㅍ ']) expect(accepts('h4-seven-sounds-type-front', input), input).toBe(true);
    for (const input of ['밖', 'ㅂㅏㄲ']) expect(accepts('h4-seven-sounds-type-outside', input), input).toBe(true);
    for (const input of ['부엌', 'ㅂㅜㅇㅓㅋ', 'ㅂㅜ ㅇㅓㅋ']) expect(accepts('h4-seven-sounds-type-kitchen', input), input).toBe(true);
    for (const input of ['없다', 'ㅇㅓㅄㄷㅏ', 'ㅇㅓㅂㅅㄷㅏ', '없 다', '없다.']) expect(accepts('h4-double-batchim-type-none', input), input).toBe(true);
    for (const input of ['많다', 'ㅁㅏㄶㄷㅏ', 'ㅁㅏㄴㅎㄷㅏ']) expect(accepts('h4-double-batchim-type-many', input), input).toBe(true);
  });
});

describe('H4 grading regression: spellings that sound alike are different answers', () => {
  it('rejects the same-sound spellings of a final: 앞 is not 압, 밖 is not 박, 부엌 is not 부억, 꽃 is not 꼳', () => {
    for (const input of ['압', 'ㅇㅏㅂ', '앞앞', '아', '앙', '안', 'ap', 'ㅇㅏ']) expect(accepts('h4-seven-sounds-type-front', input), input).toBe(false);
    for (const input of ['박', 'ㅂㅏㄱ', '밗', '밝', '바', '방', 'bak']) expect(accepts('h4-seven-sounds-type-outside', input), input).toBe(false);
    for (const input of ['부억', '부엒', '부엌엌', '부어', '부엉', 'bueok']) expect(accepts('h4-seven-sounds-type-kitchen', input), input).toBe(false);
    for (const input of ['꼳', '꼿', '꽂', '꽅', '꼬', '꽁', 'kkot']) expect(accepts('h4-double-batchim-review-type-flower', input), input).toBe(false);
  });

  it('rejects the unreduced, reduced and tensified neighbours of the double-final words, and the reading in place of the spelling', () => {
    for (const input of ['업다', '업따', '엇다', '엎다', '없따', '읎다', '없', '다', 'eopda', '[업따]']) expect(accepts('h4-double-batchim-type-none', input), input).toBe(false);
    for (const input of ['만다', '만타', '맏다', '말다', '많따', '많', 'manta', 'manda']) expect(accepts('h4-double-batchim-type-many', input), input).toBe(false);
    expect(accepts('ko:assessment:h4-day11-b-type-many-none', '많다 없다')).toBe(true);
    for (const input of ['없다 많다', '많다', '만다 없다', '많다 업다']) expect(accepts('ko:assessment:h4-day11-b-type-many-none', input), input).toBe(false);
  });

  it('rejects every swap, insertion and deletion of a final consonant in every hangul-mode answer of the unit', () => {
    let checked = 0;
    for (const question of hangulTyped) {
      const letters = decomposeText(question.acceptedAnswers[0]!);
      // Every final in the answer: a letter that follows a vowel and ends its block (before a lead or at the end).
      for (let index = 0; index < letters.length; index += 1) {
        const block = [...question.acceptedAnswers[0]!].find((char) => decomposeText(char).length === 3 && letters.includes(decomposeText(char)));
        if (block === undefined) break;
        const parts = decomposeText(block);
        const final = parts[2]!;
        if (letters[index] !== final) continue;
        for (const other of FINALS) {
          if (other === final) continue;
          const wrong = letters.slice(0, index) + other + letters.slice(index + 1);
          expect(gradeAnswer(composeJamo(wrong), question).correct, `${question.id} ${wrong}`).toBe(false);
          expect(gradeAnswer(wrong, question).correct, `${question.id} ${wrong} letters`).toBe(false);
          checked += 1;
        }
        const without = letters.slice(0, index) + letters.slice(index + 1);
        expect(gradeAnswer(composeJamo(without), question).correct, `${question.id} ${without}`).toBe(false);
        checked += 1;
        break;
      }
    }
    expect(checked).toBeGreaterThan(300);
  });

  it('keeps the batchim family 밤 밥 방 and 산 반 apart in the two-block and three-block answers', () => {
    const id = 'h4-batchim-words-type-night-house-foot';
    for (const input of ['밤 집 발', '밤집발', 'ㅂㅏㅁ ㅈㅣㅂ ㅂㅏㄹ']) expect(accepts(id, input), input).toBe(true);
    for (const input of ['밥 집 발', '밤 지 발', '밤 집 방', '밤 집 바', '발 집 밤', '밤 짐 발', '밤 집']) expect(accepts(id, input), input).toBe(false);
    for (const input of ['산 방 책', 'ㅅㅏㄴ ㅂㅏㅇ ㅊㅐㄱ']) expect(accepts('ko:assessment:h4-day11-a-type-mountain-room-book', input), input).toBe(true);
    for (const input of ['산 밤 책', '삼 방 책', '산 방 책책', '산 방 챙', '책 방 산']) expect(accepts('ko:assessment:h4-day11-a-type-mountain-room-book', input), input).toBe(false);
  });
});

describe('H4 grading regression: Revised Romanization is never an answer for Hangul', () => {
  it('rejects the RR of every Hangul answer (with each final read as it ends the syllable), in any case, and its variants', () => {
    for (const question of hangulTyped) {
      const answer = question.acceptedAnswers[0]!;
      const rr = romanizeSyllables(answer.replace(/ /gu, ''));
      const variants = [rr, rr.toUpperCase(), rr.replace(/k$/u, 'g'), rr.replace(/p$/u, 'b'), rr.replace(/t$/u, 'd'), rr.replace(/ng/gu, 'ŋ'), `${rr}.`, rr.replace(/ae/gu, 'ε')];
      for (const input of variants) expect(gradeAnswer(input, question).correct, `${question.id} ${input}`).toBe(false);
    }
  });

  it('rejects the bracketed reading and the RR word with spaces for the double-final and seven-sound answers', () => {
    for (const input of ['[앞]', '[압]', 'a p', 'ap']) expect(accepts('h4-seven-sounds-type-front', input), input).toBe(false);
    for (const input of ['[없다]', 'eop da', 'eobda']) expect(accepts('h4-double-batchim-type-none', input), input).toBe(false);
  });
});

describe('H4 grading regression: single-letter answers (jamo mode)', () => {
  it('accepts a patchim in compatibility, lead or tail conjoining form, and rejects the block, two letters and the sound-alike', () => {
    for (const input of ['ㅇ', 'ᆼ', 'ᄋ', ' ㅇ ', 'ㅇ.']) expect(accepts('h4-batchim-intro-letter-final-bang', input), JSON.stringify(input)).toBe(true);
    for (const input of ['ㄴ', 'ㅁ', 'ㅇㅇ', '방', 'ng', '', 'ᆫ']) expect(accepts('h4-batchim-intro-letter-final-bang', input), JSON.stringify(input)).toBe(false);
    for (const input of ['ㄱ', 'ᆨ', 'ᄀ']) expect(accepts('h4-batchim-stops-letter-final-chaek', input), input).toBe(true);
    for (const input of ['ㅋ', 'ㄲ', 'ㄱㄱ', '책', 'k']) expect(accepts('h4-batchim-stops-letter-final-chaek', input), input).toBe(false);
    for (const input of ['ㄹ', 'ᆯ']) expect(accepts('h4-batchim-l-letter-final-mal', input), input).toBe(true);
    for (const input of ['ㄴ', 'ㄷ', 'ㄹㄹ', 'l', '말']) expect(accepts('h4-batchim-l-letter-final-mal', input), input).toBe(false);
    for (const input of ['ㅂ', 'ᆸ']) expect(accepts('h4-batchim-words-letter-final-jip', input), input).toBe(true);
    for (const input of ['ㅍ', 'ㅃ', 'ㅁ', '집']) expect(accepts('h4-batchim-words-letter-final-jip', input), input).toBe(false);
  });

  it('asks for the first letter of a double final as one letter: ㅂ, not ㅄ, ㅅ or both', () => {
    for (const input of ['ㅂ', 'ᆸ']) expect(accepts('h4-double-batchim-letter-first-of-eop', input), input).toBe(true);
    for (const input of ['ㅄ', 'ㅅ', 'ㅂㅅ', 'ᆹ', '없', 'ㅍ']) expect(accepts('h4-double-batchim-letter-first-of-eop', input), input).toBe(false);
    expect(accepts('ko:assessment:h4-day11-a-letter-final-bam', 'ㅁ')).toBe(true);
    for (const input of ['ㅂ', 'ㅇ', 'ㄴ', '밤']) expect(accepts('ko:assessment:h4-day11-a-letter-final-bam', input), input).toBe(false);
  });
});

describe('H4 grading regression: choice questions', () => {
  it('grades choice answers by option index only, in the listening, seven-sound and double-final questions', () => {
    for (const id of ['h4-batchim-intro-listen-night', 'h4-seven-sounds-flower-final', 'h4-double-batchim-man-final', 'ko:assessment:h4-day11-review-listen-day']) {
      const question = find(id);
      expect(question.kind).toBe('choice');
      if (question.kind !== 'choice') continue;
      expect(gradeAnswer(question.correctIndex, question).correct).toBe(true);
      const key = question.options[question.correctIndex];
      for (const input of [(question.correctIndex + 1) % 3, (question.correctIndex + 2) % 3, String(key), `${question.correctIndex}`, null, undefined, [question.correctIndex]]) {
        expect(gradeAnswer(input, question).correct, `${id} ${String(input)}`).toBe(false);
      }
    }
  });
});
