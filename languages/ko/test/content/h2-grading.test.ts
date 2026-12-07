import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/index.ts';
import { composeJamo, decomposeText } from '../../src/hangul.ts';

const h2 = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h2');
const all: Question[] = [...h2.flatMap(({ questions }) => questions), ...pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h2-'))];
const find = (id: string): Question => {
  const question = all.find((item) => item.id === id || item.id === `ko:question:${id}` || item.id === `ko:assessment:${id}`);
  if (question === undefined) throw new Error(`No question ${id}`);
  return question;
};
const accepts = (id: string, input: unknown): boolean => gradeAnswer(input, find(id)).correct;
const modeOf = (question: Question) => question.extensions?.['ko:answer-mode'];

describe('H2 grading regression: aspirated and tense blocks are different answers (hangul mode)', () => {
  it('accepts 또 however the device delivers it and rejects its plain and aspirated neighbours', () => {
    const id = 'h2-tense-type-tto';
    for (const input of ['또', ' 또 ', '또.', 'ㄸㅗ', '또'.normalize('NFD'), '또​']) expect(accepts(id, input), JSON.stringify(input)).toBe(true);
    // ㄸ is not ㄷ + ㄷ as two typed blocks, and not the plain 도 or the aspirated 토.
    for (const input of ['도', '토', 'ㄷㅗ', 'ㅌㅗ', '또또', '똬', 'tto', '또 도', 'ㄸ']) expect(accepts(id, input), JSON.stringify(input)).toBe(false);
  });

  it('keeps every plain / aspirated / tense family apart in both directions', () => {
    const cases: [string, string, string[]][] = [
      ['ko:assessment:h2-day5-a-type-teo', '터', ['더', '떠', '토', '터터']],
      ['ko:assessment:h2-day6-b-type-ja-cha-jja', '자차짜', ['자자짜', '차자짜', '자짜차', '짜차자', '자차자', '쟈차짜']],
      ['h2-tense-listen-jja', '짜', ['자', '차', '싸', '짝', 'jja']],
      ['h2-review-reading-type-pa-ppa-ba', '파빠바', ['바빠파', '파파바', '파빠파', '파 빠', '빠파바']],
    ];
    for (const [id, right, wrongs] of cases) {
      expect(accepts(id, right), id).toBe(true);
      expect(accepts(id, composeJamo(decomposeText(right))), `${id} letters`).toBe(true);
      for (const input of wrongs) expect(accepts(id, input), `${id} ${input}`).toBe(false);
    }
  });

  it('rejects every swap of a letter for its plain, aspirated or tense relative in every Hangul-mode answer of the unit', () => {
    const family: [string, string[]][] = [
      ['ㄱ', ['ㅋ', 'ㄲ']], ['ㅋ', ['ㄱ', 'ㄲ']], ['ㄲ', ['ㄱ', 'ㅋ']], ['ㄷ', ['ㅌ', 'ㄸ']], ['ㅌ', ['ㄷ', 'ㄸ']], ['ㄸ', ['ㄷ', 'ㅌ']],
      ['ㅂ', ['ㅍ', 'ㅃ']], ['ㅍ', ['ㅂ', 'ㅃ']], ['ㅃ', ['ㅂ', 'ㅍ']], ['ㅈ', ['ㅊ', 'ㅉ']], ['ㅊ', ['ㅈ', 'ㅉ']], ['ㅉ', ['ㅈ', 'ㅊ']], ['ㅅ', ['ㅆ']], ['ㅆ', ['ㅅ']],
    ];
    let checked = 0;
    for (const question of all) {
      if (question.kind !== 'typed' || modeOf(question) !== 'hangul') continue;
      const letters = decomposeText(question.acceptedAnswers[0]!);
      expect(gradeAnswer(letters, question).correct, question.id).toBe(true);
      for (const [from, tos] of family) {
        const index = letters.indexOf(from);
        if (index < 0) continue;
        for (const to of tos) {
          const wrong = letters.slice(0, index) + to + letters.slice(index + 1);
          expect(gradeAnswer(composeJamo(wrong), question).correct, `${question.id} ${wrong}`).toBe(false);
          expect(gradeAnswer(wrong, question).correct, `${question.id} ${wrong}`).toBe(false);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(40);
  });

  it('accepts word and two-word answers with or without spaces and as letters, and rejects order, omissions and spellings', () => {
    const id = 'h2-first-words-type-lake-singer';
    for (const input of ['호수 가수', '호수가수', '호수  가수.', 'ㅎㅗㅅㅜ ㄱㅏㅅㅜ', 'ㅎㅗㅅㅜㄱㅏㅅㅜ']) expect(accepts(id, input), input).toBe(true);
    for (const input of ['가수 호수', '호수', '가수', '호수 가부', '허수 가수', 'hosu gasu', '호수 가수 호수']) expect(accepts(id, input), input).toBe(false);
    for (const input of ['커피 코', '코커피 ', '코 커피.', 'ㅋㅗ ㅋㅓㅍㅣ']) expect(accepts('h2-aspirated-type-nose-coffee', input), input).toBe(input.startsWith('코') || input.startsWith('ㅋㅗ'));
    for (const input of ['아빠 오빠', '아빠오빠', 'ㅇㅏㅃㅏ ㅇㅗㅃㅏ']) expect(accepts('h2-words-type-dad-brother', input), input).toBe(true);
    for (const input of ['아바 오바', '아빠 오파', '오빠 아빠', '아빠 오빠 아빠', '아파 오빠']) expect(accepts('h2-words-type-dad-brother', input), input).toBe(false);
  });

  it('accepts a listening answer typed in letters, and rejects the aspirated or plain neighbour of the spoken word', () => {
    expect(accepts('h2-aspirated-listen-coffee', '커피')).toBe(true);
    expect(accepts('h2-aspirated-listen-coffee', 'ㅋㅓㅍㅣ')).toBe(true);
    for (const input of ['거피', '커비', '게피', '커삐', '꺼피', '커피피', 'keopi']) expect(accepts('h2-aspirated-listen-coffee', input), input).toBe(false);
    expect(accepts('h2-words-listen-tail', '꼬리')).toBe(true);
    for (const input of ['고리', '코리', '꼬리리', '꼬니', 'kkori']) expect(accepts('h2-words-listen-tail', input), input).toBe(false);
  });

  it('keeps 아저씨 and 까치 exact: the doubled letters count', () => {
    expect(accepts('ko:assessment:h2-day6-a-type-uncle', '아저씨')).toBe(true);
    expect(accepts('ko:assessment:h2-day6-a-type-uncle', 'ㅇㅏㅈㅓㅆㅣ')).toBe(true);
    for (const input of ['아저시', '아저씌', '아져씨', '아자씨', '아저찌', '아저치', '아저 씨']) {
      expect(accepts('ko:assessment:h2-day6-a-type-uncle', input), input).toBe(input === '아저 씨');
    }
  });
});

describe('H2 grading regression: Vietnamese reading answers', () => {
  it('accepts readable vowels and optional aspiration parentheses', () => {
    for (const input of ['k(h)ơ-p(h)i', 'khơ phi', 'KHƠ-PHI']) expect(accepts('h2-aspirated-rr-coffee', input), input).toBe(true);
    expect(accepts('h2-words-rr-uncle', 'a-chơ-ssi')).toBe(true);
    expect(accepts('ko:assessment:h2-day6-a-rr-rabbit', 'thô-kki')).toBe(true);
    expect(accepts('h2-triplets-rr-ticket', 'p(h)iô')).toBe(true);
  });
  it('distinguishes plain, aspirated and tense consonants', () => {
    expect(accepts('h2-tense-rr-ssa', 'ssa')).toBe(true);
    expect(accepts('h2-tense-rr-ssa', 'sa')).toBe(false);
    expect(accepts('ko:assessment:h2-day5-b-rr-kko', 'kkô')).toBe(true);
    for (const input of ['kô', 'k(h)ô', 'kko']) expect(accepts('ko:assessment:h2-day5-b-rr-kko', input), input).toBe(false);
    expect(accepts('ko:assessment:h2-day6-review-rr-tea', 'ch(h)a')).toBe(true);
    for (const input of ['cha', 'chcha', 'ja']) expect(accepts('ko:assessment:h2-day6-review-rr-tea', input), input).toBe(false);
    expect(accepts('h2-aspirated-rr-coffee', 'keopi')).toBe(false);
  });
});

describe('H2 grading regression: single-letter answers (jamo mode)', () => {
  it('accepts ㄸ in compatibility or conjoining form and rejects its plain and aspirated relatives', () => {
    for (const input of ['ㄸ', 'ᄄ', 'ㄸ.', ' ㄸ ']) expect(accepts('h2-tense-letter-of-tta', input), JSON.stringify(input)).toBe(true);
    for (const input of ['ㄷ', 'ㅌ', 'ㄷㄷ', 'ㅃ', '따', 'ㄸㅏ', 'tt', 'ᄃ', '']) expect(accepts('h2-tense-letter-of-tta', input), JSON.stringify(input)).toBe(false);
    for (const input of ['ㄷ', 'ᄃ']) expect(accepts('h2-cv-reading-letter-of-du', input), input).toBe(true);
    for (const input of ['ㄸ', 'ㅌ', 'ㅂ', '두', 'ㄷㅜ']) expect(accepts('h2-cv-reading-letter-of-du', input), input).toBe(false);
    for (const input of ['ㅠ', 'ᅲ']) expect(accepts('ko:assessment:h2-day6-review-letter-of-yu', input), input).toBe(true);
    for (const input of ['ㅜ', 'ㅛ', 'ㅇ', '유']) expect(accepts('ko:assessment:h2-day6-review-letter-of-yu', input), input).toBe(false);
  });
});

describe('H2 grading regression: choice questions', () => {
  it('grades choice answers by option index only, in every listening and word question of the unit', () => {
    for (const id of ['h2-triplets-listen-ta', 'h2-words-listen-magpie', 'ko:assessment:h2-day6-a-listen-oppa']) {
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
