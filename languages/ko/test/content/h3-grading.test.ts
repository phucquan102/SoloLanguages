import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/index.ts';
import { composeJamo, decomposeText } from '../../src/hangul.ts';
import { romanizeSyllables } from '../../src/romanization.ts';

const h3 = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h3');
const all: Question[] = [...h3.flatMap(({ questions }) => questions), ...pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h3-'))];
const find = (id: string): Question => {
  const question = all.find((item) => item.id === id || item.id === `ko:question:${id}` || item.id === `ko:assessment:${id}`);
  if (question === undefined) throw new Error(`No question ${id}`);
  return question;
};
const accepts = (id: string, input: unknown): boolean => gradeAnswer(input, find(id)).correct;
const modeOf = (question: Question) => question.extensions?.['ko:answer-mode'];
const hangulTyped = all.filter((question): question is Extract<Question, { kind: 'typed' }> => question.kind === 'typed' && modeOf(question) === 'hangul');

describe('H3 grading regression: ㅐ and ㅔ are different spellings (hangul mode)', () => {
  it('accepts 노래 however the device delivers it and rejects the ㅔ spelling and the two-vowel spelling', () => {
    const id = 'h3-ae-e-type-song';
    for (const input of ['노래', ' 노래 ', '노래.', 'ㄴㅗㄹㅐ', '노래'.normalize('NFD'), '노래​']) expect(accepts(id, input), JSON.stringify(input)).toBe(true);
    // 노레 is the ㅔ spelling; ㅏ and ㅣ typed one after another do not make ㅐ.
    for (const input of ['노레', 'ㄴㅗㄹㅔ', '노라이', 'ㄴㅗㄹㅏㅣ', '노래래', '노', '라', 'norae', 'nore', '노래 노래']) expect(accepts(id, input), JSON.stringify(input)).toBe(false);
  });

  it('keeps 개 and 시계, 세계 apart from their ㅔ and ㅐ neighbours', () => {
    const id = 'h3-ae-e-type-dog-clock';
    for (const input of ['개 시계', '개시계', 'ㄱㅐ ㅅㅣㄱㅖ', 'ㄱㅐㅅㅣㄱㅖ']) expect(accepts(id, input), input).toBe(true);
    for (const input of ['게 시계', '개 시게', '개 시개', '개 세계', '시계 개', '개', '시계', '갸 시계', 'gae sigye']) expect(accepts(id, input), input).toBe(false);
    for (const input of ['노래 세계', '노래세계', 'ㄴㅗㄹㅐ ㅅㅔㄱㅖ']) expect(accepts('h3-day7-a-type-song-world', input), input).toBe(true);
    for (const input of ['노레 세계', '노래 세게', '노래 새계', '노래 새개', '세계 노래']) expect(accepts('h3-day7-a-type-song-world', input), input).toBe(false);
  });

  it('rejects every confusable vowel swap in every hangul-mode answer of the unit, as blocks and as typed letters', () => {
    const families = ['ㅐㅔ', 'ㅒㅖ', 'ㅘㅝㅙㅞㅚㅟ', 'ㅢㅣㅡ', 'ㅗㅜ', 'ㅏㅓ'];
    let checked = 0;
    for (const question of hangulTyped) {
      const letters = decomposeText(question.acceptedAnswers[0]!);
      expect(gradeAnswer(letters, question).correct, question.id).toBe(true);
      for (const family of families) {
        for (const from of family) {
          const index = letters.indexOf(from);
          if (index < 0) continue;
          for (const to of family) {
            if (to === from) continue;
            const wrong = letters.slice(0, index) + to + letters.slice(index + 1);
            expect(gradeAnswer(composeJamo(wrong), question).correct, `${question.id} ${wrong}`).toBe(false);
            expect(gradeAnswer(wrong, question).correct, `${question.id} ${wrong} letters`).toBe(false);
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(60);
  });

  it('never accepts Revised Romanization or a Vietnamese-style spelling for a Hangul answer', () => {
    for (const question of hangulTyped) {
      const answer = question.acceptedAnswers[0]!;
      const rr = romanizeSyllables(answer.replace(/ /gu, ''));
      for (const input of [rr, rr.toUpperCase(), rr.replace(/ae/gu, 'e'), rr.replace(/wa/gu, 'oa'), rr.replace(/wi/gu, 'uy').replace(/ui/gu, 'ưi')]) {
        expect(gradeAnswer(input, question).correct, `${question.id} ${input}`).toBe(false);
      }
    }
  });
});

describe('H3 grading regression: compound vowels typed as letters on a Korean keyboard', () => {
  it('composes ㅗ + ㅏ into ㅘ and ㅜ + ㅓ into ㅝ the way a device keyboard does, and rejects look-alike sequences', () => {
    for (const input of ['과', 'ㄱㅗㅏ', 'ㄱㅘ', ' 과.', '과'.normalize('NFD')]) expect(accepts('h3-w-vowels-type-gwa', input), JSON.stringify(input)).toBe(true);
    for (const input of ['궈', '괘', '고', '가', 'ㄱㅜㅓ', 'ㄱㅗㅐ', '고아', 'ㄱㅗㅣ', 'gwa', 'kwa']) expect(accepts('h3-w-vowels-type-gwa', input), JSON.stringify(input)).toBe(false);
    for (const input of ['뭐', 'ㅁㅜㅓ', 'ㅁㅝ']) expect(accepts('h3-w-vowels-type-what', input), input).toBe(true);
    for (const input of ['무어', 'ㅁㅜㅏ', '멋', '뭬', '묘', '맑']) expect(accepts('h3-w-vowels-type-what', input), input).toBe(false);
  });

  it('keeps ㅚ, ㅙ and ㅞ apart as spellings even though they are heard alike', () => {
    const id = 'h3-words-type-company-pig';
    for (const input of ['회사 돼지', '회사돼지', 'ㅎㅗㅣㅅㅏ ㄷㅗㅐㅈㅣ', 'ㅎㅚㅅㅏ ㄷㅙㅈㅣ']) expect(accepts(id, input), input).toBe(true);
    for (const input of ['휘사 돼지', '훼사 돼지', '회사 되지', '회사 뒈지', '회사 돠지', '호사 돼지', '돼지 회사']) expect(accepts(id, input), input).toBe(false);
  });

  it('accepts an ㅟ answer typed as ㅜ then ㅣ and a dictation typed as letters, and rejects 귀 for 위 (ㄱ matters)', () => {
    for (const input of ['귀', 'ㄱㅜㅣ', 'ㄱㅟ']) expect(accepts('h3-words-listen-ear', input), input).toBe(true);
    for (const input of ['위', 'ㅇㅜㅣ', '기', '구', '귀귀', 'gwi', 'wi']) expect(accepts('h3-words-listen-ear', input), input).toBe(false);
    for (const input of ['의자', 'ㅇㅡㅣㅈㅏ', 'ㅇㅢㅈㅏ']) expect(accepts('h3-ui-listen-chair', input), input).toBe(true);
    for (const input of ['이자', '으자', '의사', '위자', 'ㅇㅡㅈㅏ', 'uija']) expect(accepts('h3-ui-listen-chair', input), input).toBe(false);
  });
});

describe('H3 grading regression: single-letter answers (jamo mode)', () => {
  it('accepts ㅢ in compatibility or conjoining form and rejects ㅡ, ㅣ, the block and two letters', () => {
    for (const input of ['ㅢ', 'ᅴ', ' ㅢ ', 'ㅢ.']) expect(accepts('h3-ui-letter-of-ui', input), JSON.stringify(input)).toBe(true);
    for (const input of ['ㅡ', 'ㅣ', 'ㅡㅣ', '의', 'ㅇㅢ', 'ui', '']) expect(accepts('h3-ui-letter-of-ui', input), JSON.stringify(input)).toBe(false);
    for (const input of ['ㅐ', 'ᅢ']) expect(accepts('h3-ae-e-letter-of-sae', input), input).toBe(true);
    for (const input of ['ㅔ', 'ㅏ', 'ㅣ', '새', 'ae']) expect(accepts('h3-ae-e-letter-of-sae', input), input).toBe(false);
    for (const input of ['ㅟ', 'ᅱ']) expect(accepts('h3-words-letter-of-wi', input), input).toBe(true);
    for (const input of ['ㅚ', 'ㅜ', 'ㅣ', 'ㅢ', '위']) expect(accepts('h3-words-letter-of-wi', input), input).toBe(false);
    expect(accepts('ko:assessment:h3-day8-a-lead-of-hui', 'ㅎ')).toBe(true);
    for (const input of ['ㅢ', 'ㅇ', 'ㅅ', '희']) expect(accepts('ko:assessment:h3-day8-a-lead-of-hui', input), input).toBe(false);
  });
});

describe('H3 grading regression: choice questions', () => {
  it('grades choice answers by option index only, in every listening and spelling question of the unit', () => {
    for (const id of ['h3-ae-e-spelling-world', 'h3-ae-e-listen-song', 'h3-ui-after-consonant', 'ko:assessment:h3-day8-b-listen-wi']) {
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
