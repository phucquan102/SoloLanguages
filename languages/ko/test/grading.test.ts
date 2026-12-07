import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import language, { gradeAnswer } from '../src/index.ts';
import type { AnswerMode } from '../src/grading.ts';
import { ANSWER_MODES, answerKeyFor, isAnswerMode, jamoKey, romanizationKey } from '../src/grading.ts';
import { authored } from '../src/content/provenance.ts';

const { provenance } = authored('languages/ko/test/grading.test.ts', 'typed', 'probe');
const typed = (answers: string[], mode?: unknown): Question => ({
  id: 'ko:question:probe', kind: 'typed', prompt: { vi: 'Câu thử.' }, acceptedAnswers: answers, provenance,
  ...(mode === undefined ? {} : { extensions: { 'ko:answer-mode': mode as string } }),
});
const grade = (input: unknown, answers: string[], mode?: AnswerMode) => gradeAnswer(input, typed(answers, mode)).correct;

describe('module grading API', () => {
  it('is exported from the module entry point', () => {
    expect(typeof gradeAnswer).toBe('function');
    expect(language.manifest.code).toBe('ko');
  });

  it('declares the supported answer modes', () => {
    expect([...ANSWER_MODES]).toEqual(['hangul', 'hangul-strict-spacing', 'romanization', 'vi-reading', 'jamo']);
    for (const mode of ANSWER_MODES) expect(isAnswerMode(mode)).toBe(true);
    for (const value of ['hanzi', 'Hangul', '', undefined, null, 3, {}]) expect(isAnswerMode(value)).toBe(false);
  });

  it('grades choice questions by numeric option index only', () => {
    const choice: Question = {
      id: 'ko:question:choice', kind: 'choice', prompt: { vi: 'Chọn.' }, options: ['가', '나', '다'], correctIndex: 1, provenance,
    };
    expect(gradeAnswer(1, choice)).toEqual({ correct: true, score: 1 });
    expect(gradeAnswer('1', choice)).toEqual({ correct: false, score: 0 });
    expect(gradeAnswer(0, choice)).toEqual({ correct: false, score: 0 });
    expect(gradeAnswer('나', choice).correct).toBe(false);
  });

  it('fails closed for unknown modes and non-text typed input, and uses the default comparison without a mode', () => {
    expect(gradeAnswer('한', typed(['한'], 'hangul-v2')).correct).toBe(false);
    expect(gradeAnswer('한', typed(['한'], 7)).correct).toBe(false);
    for (const input of [null, undefined, 3, {}, [], ['한']]) {
      for (const mode of ANSWER_MODES) expect(grade(input, ['한'], mode), `${mode} ${String(input)}`).toBe(false);
      expect(grade(input, ['한'])).toBe(false);
    }
    expect(grade('감사 합니다.', ['감사합니다'])).toBe(true);
    expect(grade('ㅎㅏㄴ', ['한'])).toBe(true);
  });

  it('scores 1 for a right and 0 for a wrong typed answer', () => {
    expect(gradeAnswer('한', typed(['한'], 'hangul'))).toEqual({ correct: true, score: 1 });
    expect(gradeAnswer('안', typed(['한'], 'hangul'))).toEqual({ correct: false, score: 0 });
  });
});

describe('hangul mode', () => {
  it('ignores spacing, final punctuation and commas, and reads jamo sequences as syllables', () => {
    for (const input of ['감사합니다', '감사 합니다', '감사합니다.', '감 사 합 니 다', 'ㄱㅏㅁㅅㅏㅎㅏㅂㄴㅣㄷㅏ', '감사합니다']) {
      expect(grade(input, ['감사합니다'], 'hangul'), input).toBe(true);
    }
    expect(grade('네 감사합니다', ['네, 감사합니다'], 'hangul')).toBe(true);
  });
  it('rejects a different word, a different jamo and a romanization', () => {
    for (const input of ['고맙습니다', '감사합니', '감사함니다', 'gamsahamnida', '']) expect(grade(input, ['감사합니다'], 'hangul'), input).toBe(false);
  });
  it('accepts any of several alternatives', () => {
    expect(grade('고마워요', ['감사합니다', '고마워요'], 'hangul')).toBe(true);
  });
});

describe('hangul-strict-spacing mode', () => {
  it('requires the same word spacing, while collapsing runs of spaces and ignoring final punctuation', () => {
    expect(grade('저는 학생입니다', ['저는 학생입니다'], 'hangul-strict-spacing')).toBe(true);
    expect(grade('저는   학생입니다.', ['저는 학생입니다'], 'hangul-strict-spacing')).toBe(true);
    expect(grade(' 저는\t학생입니다 ', ['저는 학생입니다'], 'hangul-strict-spacing')).toBe(true);
    expect(grade('저는 학생입니다!', ['저는 학생입니다'], 'hangul-strict-spacing')).toBe(true);
  });
  it('rejects missing, extra and misplaced spaces', () => {
    for (const input of ['저는학생입니다', '저는 학생 입니다', '저 는 학생입니다', '저는 학생입니다 다']) {
      expect(grade(input, ['저는 학생입니다'], 'hangul-strict-spacing'), input).toBe(false);
    }
    expect(grade('저는 학생입니다', ['저는학생입니다'], 'hangul-strict-spacing')).toBe(false);
  });
  it('still composes jamo and folds the same character variants', () => {
    expect(grade('ㅎㅏㄴ ㄱㅜㄱ', ['한 국'], 'hangul-strict-spacing')).toBe(true);
    expect(grade('한국', ['한 국'], 'hangul-strict-spacing')).toBe(false);
  });
  it('treats the same inputs as correct under the default mode when only spacing differs', () => {
    expect(grade('저는학생입니다', ['저는 학생입니다'], 'hangul')).toBe(true);
    expect(grade('저는학생입니다', ['저는 학생입니다'])).toBe(true);
  });
});

describe('romanization mode (Revised Romanization)', () => {
  it.each(['gamsahamnida', 'Gamsahamnida', 'GAMSAHAMNIDA', 'gamsa hamnida', 'gamsa-hamnida', 'gamsa‐hamnida', 'gamsahamnida.', "gam'sa hamnida", ' gamsa  hamnida '])(
    'accepts %s for gamsahamnida', (input) => {
      expect(grade(input, ['gamsahamnida'], 'romanization')).toBe(true);
    },
  );
  it('treats a hyphen or space in the stored answer the same way', () => {
    expect(grade('hangugeo', ['han-gu-geo'], 'romanization')).toBe(true);
    expect(grade('han gu geo', ['han-gu-geo'], 'romanization')).toBe(true);
    expect(grade('hangugeo', ['Hangugeo!', 'x'], 'romanization')).toBe(true);
  });
  it.each(['gamsahamnid', 'gamsahamnida2', 'kamsahamnida', 'gamsahabnida', '감사합니다', ''])('rejects %j for gamsahamnida', (input) => {
    expect(grade(input, ['gamsahamnida'], 'romanization')).toBe(false);
  });
  it('is not a Hangul comparison: Hangul answers do not match romanization and the reverse', () => {
    expect(grade('감사합니다', ['gamsahamnida'], 'romanization')).toBe(false);
    expect(grade('gamsahamnida', ['감사합니다'], 'romanization')).toBe(false);
  });
  it('builds the key without case, spaces, dashes or apostrophes', () => {
    expect(romanizationKey("Gam-sa Ham'nida!")).toBe('gamsahamnida');
    expect(romanizationKey('')).toBeUndefined();
    expect(romanizationKey('- -')).toBeUndefined();
    expect(romanizationKey(null)).toBeUndefined();
  });
});

describe('jamo mode (single letters)', () => {
  it('accepts the compatibility, conjoining lead, conjoining tail and halfwidth forms of a letter alike', () => {
    for (const input of ['ㄱ', 'ᄀ', 'ᆨ', 'ﾡ', 'ㄱ.']) {
      expect(grade(input, ['ㄱ'], 'jamo'), input).toBe(true);
      expect(grade('ㄱ', [input], 'jamo'), input).toBe(true);
    }
    for (const input of ['ㅏ', 'ᅡ', 'ￂ']) expect(grade(input, ['ㅏ'], 'jamo'), input).toBe(true);
    expect(grade('ㄲ', ['ᄁ'], 'jamo')).toBe(true);
    expect(grade('ㅘ', ['ᅪ'], 'jamo')).toBe(true);
    expect(grade('ㅇ', ['ᄋ', 'ᆼ'], 'jamo')).toBe(true);
  });
  it('rejects a different letter, several letters, a syllable block, Latin and empty input', () => {
    for (const input of ['ㅋ', 'ㄲ', 'ㄱㄱ', 'ㄱㅏ', '가', '한', 'g', 'ㄱ ㄴ', '', ' ']) expect(grade(input, ['ㄱ'], 'jamo'), JSON.stringify(input)).toBe(false);
  });
  it('never accepts a stored answer that is not one letter', () => {
    expect(grade('가', ['가'], 'jamo')).toBe(false);
    expect(grade('ㄱㅏ', ['ㄱㅏ'], 'jamo')).toBe(false);
    expect(grade('ㄱ', ['', 'ㄱㄱ'], 'jamo')).toBe(false);
  });
  it('builds the key in compatibility form', () => {
    expect(jamoKey('ᄒ')).toBe('ㅎ');
    expect(jamoKey('ㅎ')).toBe('ㅎ');
    expect(jamoKey('ㅎㅏ')).toBeUndefined();
    expect(jamoKey('')).toBeUndefined();
    expect(jamoKey(undefined)).toBeUndefined();
  });
});

describe('answerKeyFor', () => {
  it('routes every mode to its key function', () => {
    expect(answerKeyFor('hangul', '감사 합니다.')).toBe('감사합니다');
    expect(answerKeyFor('hangul-strict-spacing', '감사  합니다.')).toBe('감사 합니다');
    expect(answerKeyFor('romanization', 'Gam-sa')).toBe('gamsa');
    expect(answerKeyFor('jamo', 'ᄀ')).toBe('ㄱ');
    for (const mode of ANSWER_MODES) expect(answerKeyFor(mode, 5)).toBeUndefined();
  });
});

describe('Vietnamese reading mode', () => {
  it('accepts accents in NFC or decomposed form, case and optional separators', () => {
    for (const text of ['Ơ-MƠ-NI', 'ơ mơ ni', 'ơmơni.', 'ơ-mơ-ni'.normalize('NFD')]) {
      expect(grade(text, ['ơ-mơ-ni'], 'vi-reading'), text).toBe(true);
    }
    expect(grade('khơ phi', ['k(h)ơ-p(h)i'], 'vi-reading')).toBe(true);
  });
  it('keeps vowel quality, aspiration and tense consonants significant', () => {
    for (const [input, answer] of [['o', 'ô'], ['ô', 'ơ'], ['u', 'ư'], ['sa', 'ssa'], ['ka', 'k(h)a'], ['cha', 'chch-a']] as const) {
      expect(grade(input, [answer], 'vi-reading'), input).toBe(false);
    }
    for (const input of ['', '---', '한', 'ơ1', null, {}, 1]) expect(grade(input, ['ơ'], 'vi-reading')).toBe(false);
  });
});
