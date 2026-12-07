import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/index.ts';
import { decomposeText } from '../../src/hangul.ts';
import { romanizeSyllables } from '../../src/romanization.ts';

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:t3');
const all: Question[] = [...lessons.flatMap(({ questions }) => questions), ...pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:t3-'))];
const typed = all.filter((question): question is Extract<Question, { kind: 'typed' }> => question.kind === 'typed');
const find = (id: string): Question => {
  const question = all.find((item) => item.id === id || item.id === `ko:question:${id}` || item.id === `ko:assessment:${id}`);
  if (question === undefined) throw new Error(`No question ${id}`);
  return question;
};
const accepts = (id: string, input: unknown): boolean => gradeAnswer(input, find(id)).correct;
const prompt = (question: Question): string => String((question.prompt as { vi?: string }).vi ?? question.prompt);
/** A question whose objective is the Hangul word for a number: dictation, "Viết bằng chữ Hangul" or a prompt that asks for the number in words (guide D31). */
const wordsOnlyQuestion = (question: Extract<Question, { kind: 'typed' }>): boolean =>
  question.stimulus !== undefined || /Viết bằng chữ|viết bằng chữ|số viết bằng chữ/u.test(prompt(question));

describe('T3 grading regression: a sentence or a number is accepted in every realistic typing form', () => {
  it('accepts every stored answer with other spacing, outer spaces, final or inner punctuation, decomposed letters and full-width punctuation', () => {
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
    expect(checked).toBeGreaterThan(1200);
  });

  it('reads a number the way it is typed: no spaces between digit words, and a thousands comma folds into the same key (3,000 = 3000)', () => {
    expect(accepts('t3-digits-1-write-351', '삼 오 일')).toBe(true);
    expect(accepts('t3-digits-1-write-351', '삼오일.')).toBe(true);
    expect(accepts('t3-hundreds-write-note', '오천원지폐')).toBe(true);
    expect(accepts('t3-hundreds-translate-price', '이 볼펜의 가격은 1,500 원이에요')).toBe(true);
    expect(accepts('t3-hundreds-translate-price', '이 볼펜의 가격은 천오백원이에요')).toBe(true);
  });
});

describe('T3 grading regression: Hangul number words only where the word is the objective, both spellings elsewhere (guide D31)', () => {
  it('a question that asks for the number in Hangul words accepts the words only, and the digits get a note that does not give the words away', () => {
    let checked = 0;
    for (const question of typed.filter((item) => wordsOnlyQuestion(item) && /[영공일이삼사오육칠팔구십백천만]/u.test(item.acceptedAnswers[0]!.replace(/이에요|예요/gu, '')))) {
      const notes = ((question.extensions?.['ko:near-miss'] ?? []) as { answers: string[]; accepted: boolean; message: { vi: string } }[]).filter((miss) => !miss.accepted && /chữ Hangul/u.test(miss.message['vi']));
      expect(notes.length, question.id).toBeGreaterThan(0);
      for (const miss of notes) for (const digits of miss.answers) {
        const graded = gradeAnswer(digits, question);
        expect(graded, `${question.id} ${digits}`).toMatchObject({ correct: false, feedback: { kind: 'note' } });
        for (const answer of question.acceptedAnswers) expect(graded.feedback?.message['vi'], question.id).not.toContain(answer.replace(/(\d) (?=[가-힣])/gu, '$1'));
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(30);
    expect(accepts('t3-hundreds-write-note', '5000원 지폐')).toBe(false);
    expect(accepts('t3-hundreds-write-note', '오천 원 지폐')).toBe(true);
    expect(accepts('t3-months-write-december', '12월')).toBe(false);
  });

  it('a sentence translation accepts the digits and the words: phone number, price, allowance and date, and 공 or 영 for 0', () => {
    for (const input of ['제 전화번호는 공일공 일이삼사 오육칠팔이에요', '제 전화번호는 영일영 일이삼사 오육칠팔이에요', '제 전화번호는 010-1234-5678이에요', '제 전화번호는 010 1234 5678이에요']) {
      expect(accepts('t3-phone-translate-number', input), input).toBe(true);
    }
    for (const input of ['제 전화번호는 공일공 일이삼사 오육칠팔예요', '제 전화번호는 공일공 십이삼십사 오육칠팔이에요', '제 전화번호는 공일공 일이삼사 오육칠이에요', '전화번호는 공일공 일이삼사 오육칠팔이에요']) {
      expect(accepts('t3-phone-translate-number', input), input).toBe(false);
    }
    expect(accepts('t3-tenthousands-translate-allowance'.replace('tenthousands', 'ten-thousands'), '용돈이 50000 원이에요 이 우산은 15,000 원이에요')).toBe(true);
    expect(accepts('t3-dates-translate-birthday', '제 생일은 5월 5일이에요')).toBe(true);
    expect(accepts('t3-dates-translate-birthday', '제 생일은 오월 오 일이에요')).toBe(true);
    for (const wrong of ['제 생일은 오 일 오월이에요', '제 생일은 오월 오이에요', '제 생일은 5일 5월이에요', '생일은 오월 오 일이에요']) expect(accepts('t3-dates-translate-birthday', wrong), wrong).toBe(false);
    expect(accepts('t3-dates-translate-anniversary', '제 기념일은 10월 9일이에요')).toBe(true);
    expect(accepts('t3-dates-translate-anniversary', '제 기념일은 시월 구 일이에요')).toBe(true);
    expect(accepts('t3-dates-translate-anniversary', '제 기념일은 십월 구 일이에요')).toBe(false);
  });
});

describe('T3 grading regression: number words that look alike are wrong', () => {
  it('rejects 일 for 이, a gathered tens reading for a digit-by-digit phone reading and the other way round, 일십 / 일백, and 십천', () => {
    expect(accepts('t3-digits-1-write-412', '사일이')).toBe(true);
    for (const wrong of ['사이일', '사일일', '삼일이', '사일 이 오']) expect(accepts('t3-digits-1-write-412', wrong), wrong).toBe(false);
    expect(accepts('t3-tens-write-room', '십이 호')).toBe(true);
    for (const wrong of ['일이 호', '십이호예요', '이십 호', '십이 층']) expect(accepts('t3-tens-write-room', wrong), wrong).toBe(false);
    expect(accepts('t3-hundreds-write-coin', '오백 원 동전')).toBe(true);
    for (const wrong of ['오십 원 동전', '오백 원 지폐', '일오백 원 동전', '백오 원 동전']) expect(accepts('t3-hundreds-write-coin', wrong), wrong).toBe(false);
    expect(accepts('t3-ten-thousands-write-dollar', '백 달러')).toBe(true);
    for (const wrong of ['일백 달러', '십십 달러', '백 엔']) expect(accepts('t3-ten-thousands-write-dollar', wrong), wrong).toBe(false);
    expect(accepts('t3-months-translate-june', '유월이에요')).toBe(true);
    for (const wrong of ['육월이에요', '유월예요', '육 월이에요', '월 유이에요']) expect(accepts('t3-months-translate-june', wrong), wrong).toBe(false);
    expect(accepts('t3-months-write-year', '천구백구십구 년')).toBe(true);
    for (const wrong of ['일천구백구십구 년', '천구십구 년', '구구구구 년', '천구백구십구']) expect(accepts('t3-months-write-year', wrong), wrong).toBe(false);
  });

  it('keeps 며칠 apart from 몇 일, 몇 번 from 몇, and the question from its answer', () => {
    expect(accepts('t3-dates-translate-ask-date', '날짜가 며칠이에요')).toBe(true);
    for (const wrong of ['날짜가 몇 일이에요', '날짜가 며칠예요', '날짜가 몇이에요', '날짜는 며칠이에요 며칠']) expect(accepts('t3-dates-translate-ask-date', wrong), wrong).toBe(false);
    expect(accepts('t3-phone-translate-ask', '전화번호가 몇 번이에요')).toBe(true);
    expect(accepts('t3-phone-translate-ask', '전화번호가 뭐예요')).toBe(true);
    for (const wrong of ['전화번호가 몇이에요', '전화번호가 몇 번예요', '전화번호가 뭐에요', '전화가 몇 번이에요']) expect(accepts('t3-phone-translate-ask', wrong), wrong).toBe(false);
  });
});

describe('T3 grading regression: the wrong ending is a wrong answer, 합니다체 is a nudge and 반말 a note', () => {
  it('rejects 예요 after a final consonant and misspellings while allowing full 이에요 in sentence translations, for every sentence ending in the copula', () => {
    let checked = 0;
    for (const question of typed) {
      for (const answer of question.acceptedAnswers) {
        const swaps: string[] = [];
        if (answer.endsWith('이에요')) swaps.push(answer.replace(/이에요$/u, '예요'), answer.replace(/이에요$/u, '에요'), answer.replace(/이에요$/u, '이예요'));
        else if (answer.endsWith('예요') && !answer.endsWith('뭐예요')) swaps.push(...(String((question.prompt as {vi?:string}).vi).includes('kết thúc bằng -요') ? [] : [answer.replace(/예요$/u, '이에요')]), answer.replace(/예요$/u, '이예요'), answer.replace(/예요$/u, '에요'));
        for (const input of swaps) {
          if (question.acceptedAnswers.some((accepted) => gradeAnswer(input, { ...question, extensions: { 'ko:answer-mode': 'hangul' }, acceptedAnswers: [accepted] }).correct)) continue;
          expect(gradeAnswer(input, question).correct, `${question.id} ${input}`).toBe(false);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('a dropped topic or subject particle is accepted with a nudge showing the full form (no lesson of T3 has a particle as its objective)', () => {
    let nudged = 0;
    for (const question of typed) {
      if (question.stimulus !== undefined || /chủ đề|tiểu từ/u.test(prompt(question))) continue;
      for (const answer of question.acceptedAnswers) {
        const missing = answer.replace(/([가-힣])([은는])(?= )/gu, '$1');
        if (missing === answer || question.acceptedAnswers.some((accepted) => gradeAnswer(missing, { ...question, extensions: { 'ko:answer-mode': 'hangul' }, acceptedAnswers: [accepted] }).correct)) continue;
        const graded = gradeAnswer(missing, question);
        expect(graded, `${question.id} ${missing}`).toMatchObject({ correct: true, feedback: { kind: 'nudge' } });
        expect(graded.feedback?.message['vi']).toContain(answer.replace(/(\d) (?=[가-힣])/gu, '$1'));
        nudged += 1;
      }
    }
    expect(nudged).toBeGreaterThan(5);
  });

  it('合니다체 where the prompt asks for -요 is accepted with the -요 form shown; 반말 is wrong with a note; digits stay out of this check', () => {
    let formal = 0;
    for (const question of typed.filter((item) => prompt(item).includes('kết thúc bằng -요'))) {
      for (const answer of question.acceptedAnswers) {
        const match = /(이에요|예요|아니에요|있어요|없어요)$/u.exec(answer);
        if (match === null || /\d/u.test(answer)) continue;
        const [tail] = match;
        const stem = answer.slice(0, -tail.length);
        const isQuestion = question.extensions?.['ko:speech-act'] === 'question';
        const formalForm = (isQuestion ? { 이에요:'입니까', 예요:'입니까', 아니에요:'아닙니까', 있어요:'있습니까', 없어요:'없습니까' } : { 이에요:'입니다', 예요:'입니다', 아니에요:'아닙니다', 있어요:'있습니다', 없어요:'없습니다' })[tail]!;
        const formalAnswer = isQuestion && stem.endsWith('뭐') ? `${stem.slice(0,-1)}뭡니까` : `${stem}${formalForm}`;
        const casualForm = { 이에요: '이야', 예요: '야', 아니에요: '아니야', 있어요: '있어', 없어요: '없어' }[tail]!;
        if (stem.endsWith('뭐')) continue;
        if (!question.acceptedAnswers.some((accepted) => accepted === `${stem}${formalForm}`)) {
          expect(gradeAnswer(formalAnswer, question), `${question.id} ${stem}${formalForm}`).toMatchObject({ correct: true, feedback: { kind: 'nudge' } });
          formal += 1;
        }
        expect(gradeAnswer(`${stem}${casualForm}`, question), `${question.id} 반말`).toMatchObject({ correct: false, feedback: { kind: 'note' } });
      }
    }
    expect(formal).toBeGreaterThan(20);
  });
});

describe('T3 grading regression: dictation, RR and choice items', () => {
  it('rejects the RR and the Vietnamese gloss as answers to any hangul-mode item', () => {
    for (const question of typed) {
      const answer = question.acceptedAnswers.find((item) => !/\d/u.test(item))!;
      const rr = romanizeSyllables(answer.replace(/ /gu, ''));
      for (const input of [rr, rr.toUpperCase(), 'Số điện thoại', '']) expect(gradeAnswer(input, question).correct, `${question.id} ${input}`).toBe(false);
    }
  });

  it('keeps the dictation items decided by the spelling: a reading-style spelling of the spoken number is wrong', () => {
    expect(accepts('t3-phone-listen-ask', '전화번호가 몇 번이에요')).toBe(true);
    for (const wrong of ['전화버노가 몇 번이에요', '전화번호가 몇 번이에여', '전화번호가 몇 번이']) expect(accepts('t3-phone-listen-ask', wrong), wrong).toBe(false);
    expect(accepts('t3-tens-listen-score', '점수가 구십오 점이에요')).toBe(true);
    for (const wrong of ['점수가 구오 점이에요', '점쑤가 구십오 점이에요', '점수가 구십오 점이에요 점']) expect(accepts('t3-tens-listen-score', wrong), wrong).toBe(false);
  });

  it('accepts 누구 물건 for 누구의 물건 and both spacings of 만 오천', () => {
    expect(accepts('t3-day9-review-t2-whose', '이것은 누구 물건이에요')).toBe(true);
    expect(accepts('t3-day9-review-t2-whose', '이것은 누구의 물건이에요')).toBe(true);
    const sum = typed.find((question) => question.acceptedAnswers.some((answer) => answer.includes('만 오천')))!;
    expect(accepts(sum.id, '용돈이 오만 원이에요 이 우산은 만오천 원이에요')).toBe(true);
    expect(accepts(sum.id, '용돈이 오만 원이에요 이 우산은 만 오천 원이에요')).toBe(true);
  });

  it('grades choice items by index only', () => {
    for (const question of all.filter((item) => item.kind === 'choice')) {
      if (question.kind !== 'choice') continue;
      for (const wrong of [-1, 3, 'x', '삼', null]) expect(gradeAnswer(wrong as never, question).correct, question.id).toBe(false);
      expect(gradeAnswer(question.correctIndex, question).correct, question.id).toBe(true);
    }
  });
});
