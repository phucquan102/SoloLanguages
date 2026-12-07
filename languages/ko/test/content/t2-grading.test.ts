import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/index.ts';
import { decomposeText } from '../../src/hangul.ts';
import { romanizeSyllables } from '../../src/romanization.ts';

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:t2');
const all: Question[] = [...lessons.flatMap(({ questions }) => questions), ...pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:t2-'))];
const typed = all.filter((question): question is Extract<Question, { kind: 'typed' }> => question.kind === 'typed');
const find = (id: string): Question => {
  const question = all.find((item) => item.id === id || item.id === `ko:question:${id}` || item.id === `ko:assessment:${id}`);
  if (question === undefined) throw new Error(`No question ${id}`);
  return question;
};
const accepts = (id: string, input: unknown): boolean => gradeAnswer(input, find(id)).correct;
/** True when the input is also one of the question's own accepted variants (so it may not be asserted as wrong). */
const isVariant = (question: Extract<Question, { kind: 'typed' }>, input: string): boolean =>
  question.acceptedAnswers.some((answer) => gradeAnswer(input, { ...question, extensions: { 'ko:answer-mode': 'hangul' }, acceptedAnswers: [answer] }).correct);
/** Lessons whose objective is a particle: a dropped particle stays wrong there (guide D30). */
const PARTICLE_LESSONS = ['t2-not-', 't2-subject-topic-', 't2-exist-'];
const particleRequired = (question: Extract<Question, { kind: 'typed' }>): boolean =>
  PARTICLE_LESSONS.some((prefix) => question.id.startsWith(`ko:question:${prefix}`)) || /chủ đề|tiểu từ/u.test(String((question.prompt as { vi?: string }).vi ?? question.prompt));

describe('T2 grading regression: a sentence is accepted in every realistic typing form', () => {
  it('accepts every stored sentence with other spacing, outer spaces, final or inner punctuation, decomposed letters and full-width punctuation', () => {
    let checked = 0;
    for (const question of typed) {
      for (const answer of question.acceptedAnswers) {
        const words = answer.split(' ');
        const inputs = [answer, answer.replace(/ /gu, ''), `  ${answer}  `, `${answer}.`, `${answer}?`, `${answer}!`, `${answer}~`, `${answer}。`, answer.replace(/ /gu, '  '),
          decomposeText(answer), answer.normalize('NFD'), answer.replace(/ /gu, ', ')];
        for (let cut = 1; cut < words.length; cut += 1) inputs.push(`${words.slice(0, cut).join(' ')}. ${words.slice(cut).join(' ')}?`);
        for (const input of inputs) {
          expect(gradeAnswer(input, question).correct, `${question.id} ${JSON.stringify(input)}`).toBe(true);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(1000);
  });

  it('accepts the spacing a learner may choose inside a phrase (이것은뭐예요, 이 사람은 누구예요 with no spaces), because spacing is not graded', () => {
    expect(accepts('t2-what-is-this-translate-ask', '이것은뭐예요? 공책이에요.')).toBe(true);
    expect(accepts('t2-subject-topic-translate-whoisit', '이사람은누구예요')).toBe(true);
    expect(accepts('t2-possessive-translate-pen', '이것은 선생님의볼펜이에요')).toBe(true);
  });
});

describe('T2 grading regression: the wrong ending is a wrong answer (이에요 vs 예요, 아니에요 vs 아니예요, 있어요 vs 없어요)', () => {
  it('rejects 예요 after a final consonant and misspellings while allowing full 이에요 in sentence translations, for every sentence ending in the copula', () => {
    let checked = 0;
    for (const question of typed) {
      for (const answer of question.acceptedAnswers) {
        const swaps: string[] = [];
        if (answer.endsWith('이에요')) swaps.push(answer.replace(/이에요$/u, '예요'), answer.replace(/이에요$/u, '에요'), answer.replace(/이에요$/u, '이예요'));
        else if (answer.endsWith('예요') && !answer.endsWith('뭐예요')) swaps.push(...(String((question.prompt as {vi?:string}).vi).includes('kết thúc bằng -요') ? [] : [answer.replace(/예요$/u, '이에요')]), answer.replace(/예요$/u, '이예요'), answer.replace(/예요$/u, '에요'));
        for (const input of swaps) {
          if (isVariant(question, input)) continue;
          expect(gradeAnswer(input, question).correct, `${question.id} ${input}`).toBe(false);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(150);
  });

  it('rejects 아니예요 and swaps 있어요 <-> 없어요 with the note showing the standard spelling where there is one', () => {
    const spelling = gradeAnswer('이것은 책이 아니예요', find('t2-not-translate-book'));
    expect(spelling.correct).toBe(false);
    expect(accepts('t2-not-translate-book', '이것은 책이 아니에요 저것은 제 물건이 아니에요')).toBe(true);
    const typo = gradeAnswer('이것은 책이 아니에요 저것은 제 물건이 아니예요', find('t2-not-translate-book'));
    expect(typo.correct).toBe(false);
    expect(typo.feedback?.kind).toBe('note');
    expect(typo.feedback?.message['vi']).toContain('아니에요');
    expect(accepts('t2-exist-translate-have-three', '저는 사진이 없어요 신문이 있어요 선물이 있어요')).toBe(false);
    expect(accepts('t2-exist-translate-no-watch', '저는 시계가 있어요 돈이 없어요')).toBe(false);
    expect(accepts('t2-exist-translate-no-watch', '저는 시계가 없어요 돈이 없어요')).toBe(true);
  });
});

describe('T2 grading regression: particles', () => {
  it('rejects the wrong 이/가 (책가, 시계이) and a missing particle where the lesson objective is the particle, with a hint that does not give the form', () => {
    expect(accepts('t2-not-translate-watch', '저것은 시계가 아니에요 그것은 선물이 아니에요')).toBe(true);
    for (const wrong of ['저것은 시계이 아니에요 그것은 선물이 아니에요', '저것은 시계는 아니에요 그것은 선물이 아니에요', '저것은 시계 아니에요 그것은 선물이 아니에요', '저것은 시계가 아니에요 그것은 선물 아니에요']) {
      expect(accepts('t2-not-translate-watch', wrong), wrong).toBe(false);
    }
    const hint = gradeAnswer('저것은 시계 아니에요 그것은 선물 아니에요', find('t2-not-translate-watch'));
    expect(hint.feedback?.kind).toBe('note');
    expect(hint.feedback?.message['vi']).not.toContain('시계가');
  });

  it('a dropped topic or subject particle is accepted with a nudge showing the full form, except where the particle is the objective (owner decision 2026-11-13)', () => {
    let nudged = 0;
    let required = 0;
    for (const question of typed) {
      const must = question.stimulus !== undefined || particleRequired(question);
      for (const answer of question.acceptedAnswers) {
        const drops = [answer.replace(/([가-힣])([은는])(?= )/gu, '$1'), answer.replace(/([가-힣]+)[이가](?= (?:있어요|없어요|아니에요))/gu, '$1')];
        for (const missing of drops) {
          if (missing === answer || isVariant(question, missing)) continue;
          const graded = gradeAnswer(missing, question);
          expect(graded.correct, `${question.id} ${missing}`).toBe(!must);
          expect(graded.feedback?.kind, `${question.id} ${missing}`).toBe(must ? 'note' : 'nudge');
          if (must) required += 1;
          else { expect(graded.feedback?.message['vi']).toContain(answer); nudged += 1; }
        }
      }
    }
    expect(nudged).toBeGreaterThan(15);
    expect(required).toBeGreaterThan(15);
    // A colloquial omission can be grammatical, but dictation requires the words actually spoken.
    expect(accepts('t2-exist-listen-question', '질문 있어요')).toBe(false);
    expect(gradeAnswer('약속 없어요', find('t2-day8-a-listen-appointment'))).toMatchObject({ correct: false });
    expect(accepts('t2-my-things-translate-ask', '볼펜 있어요')).toBe(false);
  });

  it('teaches 저 -> 제가 and 누구 -> 누가: the blended and the plain forms are wrong (case study of the contrast lesson)', () => {
    expect(accepts('t2-subject-topic-translate-i', '제가 학생이에요')).toBe(true);
    for (const wrong of ['저가 학생이에요', '저는 학생이에요', '제는 학생이에요', '학생이에요', '제가 학생예요']) expect(accepts('t2-subject-topic-translate-i', wrong), wrong).toBe(false);
    expect(accepts('t2-subject-topic-pick-nuga', 1)).toBe(true);
    expect(accepts('t2-subject-topic-translate-whoisit', '이 사람은 누구예요')).toBe(true);
    for (const wrong of ['이 사람은 누구이예요', '이 사람은 누구에요', '이 사람 누구예요 사람', '사람은 이 누구예요']) expect(accepts('t2-subject-topic-translate-whoisit', wrong), wrong).toBe(false);
  });
});

describe('T2 grading regression: style, spelling notes and the two meanings of 의', () => {
  it('합니다체 where the prompt asks for -요 is accepted with a note showing the -요 form (not after 뭐); 반말 stays wrong with a note', () => {
    let formal = 0;
    for (const question of typed) {
      if (!String((question.prompt as { vi?: string }).vi).includes('kết thúc bằng -요')) continue;
      for (const answer of question.acceptedAnswers) {
        const match = /(이에요|예요|아니에요|있어요|없어요)$/u.exec(answer);
        if (match === null) continue;
        const [tail] = match;
        const stem = answer.slice(0, -tail.length);
        const isQuestion = question.extensions?.['ko:speech-act'] === 'question';
        const formalForm = (isQuestion ? { 이에요:'입니까', 예요:'입니까', 아니에요:'아닙니까', 있어요:'있습니까', 없어요:'없습니까' } : { 이에요:'입니다', 예요:'입니다', 아니에요:'아닙니다', 있어요:'있습니다', 없어요:'없습니다' })[tail]!;
        const formalAnswer = isQuestion && stem.endsWith('뭐') ? `${stem.slice(0,-1)}뭡니까` : `${stem}${formalForm}`;
        const casualForm = { 이에요: '이야', 예요: '야', 아니에요: '아니야', 있어요: '있어', 없어요: '없어' }[tail]!;
        if (stem.endsWith('뭐') && !isQuestion) expect(gradeAnswer(formalAnswer, question).correct, `${question.id} 뭐${formalForm}`).toBe(false);
        else if (!isVariant(question, formalAnswer)) {
          expect(gradeAnswer(formalAnswer, question), `${question.id} ${stem}${formalForm}`).toMatchObject({ correct: true, feedback: { kind: 'nudge' } });
          expect(gradeAnswer(formalAnswer, question).feedback?.message['vi']).toContain(answer);
          formal += 1;
        }
        expect(gradeAnswer(`${stem}${casualForm}`, question), `${question.id} 반말`).toMatchObject({ correct: false, feedback: { kind: 'note' } });
      }
    }
    expect(formal).toBeGreaterThan(30);
    expect(accepts('t2-what-is-this-translate-wallet', '그것은 지갑이에요 저것은 안경입니다')).toBe(true);
  });

  it('the misspellings 뭐에요 / 에요 / 이예요 are wrong and the note shows the standard spelling', () => {
    const mwo = gradeAnswer('이것은 뭐에요', find('t2-what-is-this-translate-ask'));
    expect(mwo.correct).toBe(false);
    const mwoFull = gradeAnswer('이것은 뭐에요 공책이에요', find('t2-what-is-this-translate-ask'));
    expect(mwoFull).toMatchObject({ correct: false });
    const phone = gradeAnswer('그것은 휴대폰에요', find('t2-this-that-translate-phone'));
    expect(phone).toMatchObject({ correct: false, feedback: { kind: 'note' } });
    expect(phone.feedback?.message['vi']).toContain('휴대폰이에요');
  });

  it('accepts 의 and its omission between two nouns, and 제 / 저의, but not the reversed order or 제의', () => {
    expect(accepts('t2-possessive-translate-pen', '이것은 선생님의 볼펜이에요')).toBe(true);
    expect(accepts('t2-possessive-translate-pen', '이것은 선생님 볼펜이에요')).toBe(true);
    expect(accepts('t2-possessive-translate-mine', '저것은 제 사전이에요')).toBe(true);
    expect(accepts('t2-possessive-translate-mine', '저것은 저의 사전이에요')).toBe(true);
    for (const wrong of ['저것은 사전 제예요', '저것은 사전의 제예요', '저것은 제의 사전이에요', '저것은 저 사전이에요']) expect(accepts('t2-possessive-translate-mine', wrong), wrong).toBe(false);
    expect(accepts('t2-possessive-translate-pen', '이것은 볼펜의 선생님이에요')).toBe(false);
  });
});

describe('T2 grading regression: demonstratives, word order and wrong content', () => {
  it('rejects the wrong demonstrative, the determiner in place of the pronoun, a missing topic word and Vietnamese word order', () => {
    expect(accepts('t2-this-that-translate-pencil', '이것은 연필이에요')).toBe(true);
    for (const wrong of ['그것은 연필이에요', '저것은 연필이에요', '이 연필이에요', '이것 연필', '연필 이것은이에요', '연필이에요']) expect(accepts('t2-this-that-translate-pencil', wrong), wrong).toBe(false);
    expect(accepts('t2-determiner-translate-tv', '저 텔레비전은 한국 텔레비전이에요')).toBe(true);
    for (const wrong of ['저것 텔레비전은 한국 텔레비전이에요', '텔레비전 저는 한국 텔레비전이에요', '저 텔레비전은 한국 이에요', '이 텔레비전은 한국 텔레비전이에요']) expect(accepts('t2-determiner-translate-tv', wrong), wrong).toBe(false);
  });

  it('keeps 아니에요 and 이에요 apart: a negation is not accepted for an affirmation and the other way round', () => {
    expect(accepts('t2-not-translate-book', '이것은 책이에요 저것은 제 물건이에요')).toBe(false);
    expect(accepts('t2-not-translate-book', '이것은 책이 아니에요')).toBe(false);
    expect(accepts('t2-exist-translate-no-watch', '저는 시계가 아니에요 돈이 없어요')).toBe(false);
  });

  it('rejects the RR and the Vietnamese gloss as answers to any hangul-mode item', () => {
    for (const question of typed) {
      const answer = question.acceptedAnswers[0]!;
      const rr = romanizeSyllables(answer.replace(/ /gu, ''));
      for (const input of [rr, rr.toUpperCase(), 'Đây là sách', '']) expect(gradeAnswer(input, question).correct, `${question.id} ${input}`).toBe(false);
    }
  });

  it('keeps the dictation items decided by the spelling: a reading-style spelling of the spoken sentence is wrong', () => {
    expect(accepts('t2-this-that-listen-phone', '저것은 휴대폰이에요')).toBe(true);
    for (const wrong of ['저걷은 휴대폰이에요', '저거슨 휴대포니에요', '저것은 휴대폰이에여']) expect(accepts('t2-this-that-listen-phone', wrong), wrong).toBe(false);
    expect(accepts('t2-exist-listen-question', '질문이 있어요')).toBe(true);
    for (const wrong of ['질문이 이써요', '질문이 있어', '질문이 없어요']) expect(accepts('t2-exist-listen-question', wrong), wrong).toBe(false);
  });
});

describe('T2 grading regression: choice items grade by index only', () => {
  it('accepts the stored index and nothing else, whatever the option text', () => {
    for (const question of all.filter((item) => item.kind === 'choice')) {
      if (question.kind !== 'choice') continue;
      for (const wrong of [-1, 3, 'x', '이것은', null]) expect(gradeAnswer(wrong as never, question).correct, question.id).toBe(false);
      expect(gradeAnswer(question.correctIndex, question).correct, question.id).toBe(true);
    }
  });
});
