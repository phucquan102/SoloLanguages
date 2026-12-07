import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/index.ts';
import { authored } from '../../src/content/provenance.ts';
import { composeJamo, decomposeText } from '../../src/hangul.ts';

const all: Question[] = [...pack.lessons.flatMap(({ questions }) => questions), ...pack.assessments];
const find = (id: string): Question => {
  const question = all.find((item) => item.id === id || item.id === `ko:question:${id}` || item.id === `ko:assessment:${id}`);
  if (question === undefined) throw new Error(`No question ${id}`);
  return question;
};
const accepts = (id: string, input: unknown): boolean => gradeAnswer(input, find(id)).correct;
const modeOf = (question: Question) => question.extensions?.['ko:answer-mode'];

/** What a learner types on a device Korean keyboard: the letters of each block in order, e.g. 우 as ㅇㅜ. */
const typedLetters = (text: string): string => decomposeText(text);

describe('H1 grading regression: syllable answers (hangul mode)', () => {
  it('accepts 우 however the device delivers it: block, letters typed in order, conjoining or decomposed form, spacing and a final dot', () => {
    const id = 'h1-vowels-basic-type-u';
    expect(modeOf(find(id))).toBe('hangul');
    for (const input of ['우', ' 우 ', '우.', 'ㅇㅜ', '우', '우'.normalize('NFD'), '우​']) expect(accepts(id, input), JSON.stringify(input)).toBe(true);
  });

  it('rejects the wrong vowel: ㅜ is not ㅡ or ㅗ, and neither letters-only nor Latin answers pass', () => {
    const id = 'h1-vowels-basic-type-u';
    for (const input of ['으', '오', '어', '아', '이', 'ㅇㅡ', 'ㅇㅗ', 'ㅜ', 'ㅇ', 'u', 'U', '우우', '', ' ', '우 으']) {
      expect(accepts(id, input), JSON.stringify(input)).toBe(false);
    }
  });

  it('keeps ㅓ and ㅗ apart in both directions', () => {
    expect(accepts('h1-block-layout-type-eo', '어')).toBe(true);
    expect(accepts('h1-block-layout-type-eo', 'ㅇㅓ')).toBe(true);
    for (const input of ['오', 'ㅇㅗ', 'ㅓ', 'eo']) expect(accepts('h1-block-layout-type-eo', input), input).toBe(false);
    expect(accepts('h1-block-layout-type-o', '오')).toBe(true);
    for (const input of ['어', 'ㅇㅓ', '우', 'ㅗ', 'o']) expect(accepts('h1-block-layout-type-o', input), input).toBe(false);
  });

  it('keeps ㅡ and ㅜ apart, ㅕ and ㅛ apart, and ㅠ apart from ㅜ', () => {
    expect(accepts('ko:assessment:h1-day1-b-type-eu', '으')).toBe(true);
    for (const input of ['우', 'ㅇㅜ', 'ㅡ', 'eu']) expect(accepts('ko:assessment:h1-day1-b-type-eu', input), input).toBe(false);
    expect(accepts('h1-vowels-y-type-yu', '유')).toBe(true);
    for (const input of ['우', '요', '여', 'ㅇㅜ', 'ㅇㅛ']) expect(accepts('h1-vowels-y-type-yu', input), input).toBe(false);
    expect(accepts('ko:assessment:h1-day2-a-seq-yo-yeo', '요여')).toBe(true);
    for (const input of ['여요', '요요', '여여', '요유', '요 여 우']) expect(accepts('ko:assessment:h1-day2-a-seq-yo-yeo', input), input).toBe(false);
  });

  it('accepts word and sequence answers with or without spaces and in letters, and rejects order, omissions and swapped vowels', () => {
    const id = 'ko:assessment:h1-day2-b-type-child-milk';
    for (const input of ['아이 우유', '아이우유', '아이  우유.', 'ㅇㅏㅇㅣ ㅇㅜㅇㅠ', 'ㅇㅏㅇㅣㅇㅜㅇㅠ']) expect(accepts(id, input), input).toBe(true);
    for (const input of ['우유 아이', '아이', '우유', '아이 우', '아이 으유', '어이 우유', '아이 우요', 'ai uyu']) expect(accepts(id, input), input).toBe(false);
    const listening = 'h1-consonants-plain-listen-meat';
    expect(accepts(listening, '고기')).toBe(true);
    expect(accepts(listening, 'ㄱㅗㄱㅣ')).toBe(true);
    // 거기 (a real word, "there") differs only in ㅗ/ㅓ, and 구기 in ㅗ/ㅜ.
    for (const input of ['거기', '구기', '고 기 기', 'gogi', '고']) expect(accepts(listening, input), input).toBe(false);
  });

  it('rejects every wrong-vowel variant of every Hangul answer in the unit, typed as blocks or as letters', () => {
    const swaps: [string, string][] = [['ㅓ', 'ㅗ'], ['ㅗ', 'ㅓ'], ['ㅡ', 'ㅜ'], ['ㅜ', 'ㅡ'], ['ㅕ', 'ㅛ'], ['ㅛ', 'ㅕ'], ['ㅏ', 'ㅓ'], ['ㅠ', 'ㅜ']];
    let checked = 0;
    for (const question of all) {
      if (question.kind !== 'typed' || modeOf(question) !== 'hangul') continue;
      const answer = question.acceptedAnswers[0]!;
      const letters = typedLetters(answer);
      expect(gradeAnswer(letters, question).correct, question.id).toBe(true);
      for (const [from, to] of swaps) {
        const index = letters.indexOf(from);
        if (index < 0) continue;
        const wrong = letters.slice(0, index) + to + letters.slice(index + 1);
        expect(gradeAnswer(composeJamo(wrong), question).correct, `${question.id} ${wrong}`).toBe(false);
        expect(gradeAnswer(wrong, question).correct, `${question.id} ${wrong}`).toBe(false);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(20);
  });
});

describe('H1 grading regression: Vietnamese reading answers', () => {
  it('accepts Vietnamese vowels and syllable separators', () => {
    for (const input of ['ơ-mơ-ni', 'Ơ MƠ NI', 'ơmơni.']) expect(accepts('h1-consonants-nasal-rr-mother', input), input).toBe(true);
    for (const input of ['na-mu', 'NA MU', 'namu.']) expect(accepts('h1-consonants-nasal-rr-tree', input), input).toBe(true);
    expect(accepts('h1-vowels-y-rr-fox', 'iơ-u')).toBe(true);
    expect(accepts('ko:assessment:h1-day1-a-rr-eu', 'ư')).toBe(true);
    expect(accepts('h1-vowels-basic-rr-o', 'ô')).toBe(true);
  });
  it('rejects RR and changed vowels or consonants', () => {
    for (const input of ['eomeoni', 'ô-mơ-ni', 'ơ-mô-ni', '어머니', 'ơmơni2']) expect(accepts('h1-consonants-nasal-rr-mother', input), input).toBe(false);
    for (const input of ['o', 'ơ', 'eo', 'u']) expect(accepts('h1-vowels-basic-rr-o', input), input).toBe(false);
    for (const input of ['u', 'eu', '으']) expect(accepts('ko:assessment:h1-day1-a-rr-eu', input), input).toBe(false);
  });
});

describe('H1 grading regression: single-letter answers (jamo mode)', () => {
  it('accepts the letter in compatibility or conjoining form, with or without a final dot', () => {
    for (const input of ['ㅓ', 'ᅥ', 'ㅓ.', ' ㅓ ']) expect(accepts('h1-vowels-basic-letter-of-eo', input), JSON.stringify(input)).toBe(true);
    for (const input of ['ㅜ', 'ᅮ']) expect(accepts('h1-block-layout-letter-of-u', input), input).toBe(true);
    for (const input of ['ㅕ', 'ᅧ']) expect(accepts('h1-vowels-y-letter-of-yeo', input), input).toBe(true);
    for (const input of ['ㅡ', 'ᅳ']) expect(accepts('h1-consonants-nasal-review-letter-of-neu', input), input).toBe(true);
  });

  it('rejects the paired vowel, other letters, the block itself, several letters and Latin', () => {
    const wrong: Record<string, string[]> = {
      'h1-vowels-basic-letter-of-eo': ['ㅗ', 'ㅏ', 'ㅡ', '어', 'ㅇㅓ', 'ㅓㅓ', 'eo', 'e', ''],
      'h1-block-layout-letter-of-u': ['ㅡ', 'ㅗ', 'ㅠ', '우', 'ㅇㅜ', 'u'],
      'h1-vowels-y-letter-of-yeo': ['ㅛ', 'ㅓ', 'ㅑ', '여', 'ㅇㅕ', 'yeo'],
      'h1-consonants-nasal-review-letter-of-neu': ['ㅜ', 'ㅗ', 'ㄴ', '느', 'ㄴㅡ', 'eu'],
      'ko:assessment:h1-day1-b-letter-i': ['ㅡ', 'ㅏ', 'ㅇ', '이', 'ㅇㅣ', 'i'],
      'h1-consonants-plain-review-letter-of-seo': ['ㅗ', 'ㅏ', 'ㅅ', '서', 'ㅅㅓ'],
    };
    for (const [id, inputs] of Object.entries(wrong)) for (const input of inputs) expect(accepts(id, input), `${id} ${input}`).toBe(false);
  });
});

describe('H1 grading regression: choice questions and the jamo-copy hazard', () => {
  it('grades choice answers by option index only', () => {
    const question = find('h1-vowels-basic-block-eo');
    expect(question.kind).toBe('choice');
    if (question.kind !== 'choice') return;
    expect(gradeAnswer(question.correctIndex, question).correct).toBe(true);
    for (const input of [question.correctIndex === 0 ? 1 : 0, '어', `${question.correctIndex}`, null, undefined, [question.correctIndex]]) {
      expect(gradeAnswer(input, question).correct, String(input)).toBe(false);
    }
  });

  it('documents why typed stems must not show letters: composed jamo are marked correct', () => {
    const { provenance } = authored('languages/ko/test/content/h1-grading.test.ts', 'typed', 'copy');
    const hazard: Question = {
      id: 'ko:question:copy', kind: 'typed', prompt: { vi: 'Gõ ㅇ + ㅏ.' }, acceptedAnswers: ['아'], provenance,
      extensions: { 'ko:answer-mode': 'hangul' },
    };
    expect(gradeAnswer('ㅇㅏ', hazard).correct).toBe(true);
    // The real H1 typed questions never show those letters, so the hazard cannot occur.
    for (const question of all) {
      if (question.kind !== 'typed' || modeOf(question) === 'vi-reading') continue;
      const shown = JSON.stringify(question.prompt).replace(/[^ㄱ-ㆎ]/gu, '');
      if (shown.length > 0) expect(gradeAnswer(shown, question).correct, question.id).toBe(false);
    }
  });

  it('grades listening questions the same way with or without audio: the fallback changes only the stem', () => {
    const typedListening = find('ko:assessment:h1-day3-b-listen-sea');
    expect(typedListening.stimulus?.kind).toBe('audio');
    expect(accepts('ko:assessment:h1-day3-b-listen-sea', '바다')).toBe(true);
    expect(accepts('ko:assessment:h1-day3-b-listen-sea', 'ㅂㅏㄷㅏ')).toBe(true);
    for (const input of ['바나', '파다', '마다', '바타', 'bada']) expect(accepts('ko:assessment:h1-day3-b-listen-sea', input), input).toBe(false);
    const choiceListening = find('h1-vowel-pairs-listen-eo');
    if (choiceListening.kind === 'choice') {
      expect(gradeAnswer(choiceListening.correctIndex, choiceListening).correct).toBe(true);
      expect(choiceListening.options[choiceListening.correctIndex]).toBe('어');
    }
  });
});
