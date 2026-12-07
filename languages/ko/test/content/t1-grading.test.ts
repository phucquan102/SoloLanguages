import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/index.ts';
import { decomposeText } from '../../src/hangul.ts';
import { romanizeSyllables } from '../../src/romanization.ts';

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:t1');
const all: Question[] = [...lessons.flatMap(({ questions }) => questions), ...pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:t1-'))];
const typed = all.filter((question): question is Extract<Question, { kind: 'typed' }> => question.kind === 'typed');
const find = (id: string): Question => {
  const question = all.find((item) => item.id === id || item.id === `ko:question:${id}` || item.id === `ko:assessment:${id}`);
  if (question === undefined) throw new Error(`No question ${id}`);
  return question;
};
const accepts = (id: string, input: unknown): boolean => gradeAnswer(input, find(id)).correct;
/** True when the input is also one of the question's own accepted variants (so it may not be asserted as wrong). */
const isVariant = (question: Extract<Question, { kind: 'typed' }>, input: string): boolean => question.acceptedAnswers.some((answer) => gradeAnswer(input, { ...question, extensions: { 'ko:answer-mode': 'hangul' }, acceptedAnswers: [answer] }).correct);

describe('T1 grading regression: a sentence is accepted in every realistic typing form', () => {
  it('accepts every stored sentence with other spacing, outer spaces, a final dot, question mark or tilde, decomposed letters and full-width punctuation', () => {
    let checked = 0;
    for (const question of typed) {
      for (const answer of question.acceptedAnswers) {
        const joined = answer.replace(/ /gu, '');
        for (const input of [answer, joined, `  ${answer}  `, `${answer}.`, `${answer}?`, `${answer}!`, `${answer}~`, `${answer}。`, answer.replace(/ /gu, '  '),
          decomposeText(answer), answer.normalize('NFD'), answer.replace(/ /gu, ', ')]) {
          expect(gradeAnswer(input, question).correct, `${question.id} ${JSON.stringify(input)}`).toBe(true);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(800);
  });

  it('accepts the spacing a learner may choose inside a nationality or a name + 씨 (한국사람이에요, 민수씨는 ...), because spacing is not graded', () => {
    expect(accepts('t1-which-country-translate-vn', '저는 베트남사람이에요')).toBe(true);
    expect(accepts('t1-which-country-translate-vn', '저는베트남사람이에요.')).toBe(true);
    expect(accepts('t1-which-country-translate-mr-japan', '민수씨는 일본사람이에요')).toBe(true);
    expect(accepts('t1-greetings-type-nice', '만나서반갑습니다')).toBe(true);
    expect(accepts('t1-greetings-type-everyone', '여러분, 안녕하세요!')).toBe(true);
  });
});

describe('T1 grading regression: the wrong ending is a wrong answer (이에요 vs 예요, 은 vs 는)', () => {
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
    expect(checked).toBeGreaterThan(120);
  });

  it('rejects the wrong topic particle: 저은 and 사람는, and a missing 은/는 where the lesson objective is the particle (저 학생이에요) with a hint', () => {
    expect(accepts('t1-topic-translate-i-student', '저는 학생이에요')).toBe(true);
    for (const wrong of ['저은 학생이에요', '저 학생이에요', '학생이에요', '저는 학생예요', '저는 학생', '저가 학생이에요']) expect(accepts('t1-topic-translate-i-student', wrong), wrong).toBe(false);
    const hint = gradeAnswer('저 학생이에요', find('t1-topic-translate-i-student'));
    expect(hint.feedback?.kind).toBe('note');
    expect(hint.feedback?.message['vi']).not.toContain('저는');
    // 사람 = "người, con người"; "người này" is 이 사람.
    expect(accepts('t1-topic-translate-person', '이 사람은 선생님이에요')).toBe(true);
    for (const wrong of ['사람은 선생님이에요', '이 사람는 선생님이에요', '이 사람 선생님이에요', '이 사람은 선생님예요']) expect(accepts('t1-topic-translate-person', wrong), wrong).toBe(false);
    expect(accepts('t1-topic-translate-woman-friend', '여자는 친구예요')).toBe(true);
    expect(accepts('t1-topic-translate-woman-friend', '여자은 친구예요')).toBe(false);
  });

  it('a dropped topic particle is accepted with a nudge showing the full form, except in the topic lesson where the particle is the objective (owner decision 2026-11-13)', () => {
    let nudged = 0;
    for (const question of typed) {
      const required = question.stimulus !== undefined || question.id.startsWith('ko:question:t1-topic-') || /chủ đề|tiểu từ/u.test(String((question.prompt as { vi?: string }).vi ?? question.prompt));
      for (const answer of question.acceptedAnswers) {
        const missing = answer.replace(/([가-힣])([은는])(?= )/gu, '$1');
        if (missing === answer || isVariant(question, missing)) continue;
        const graded = gradeAnswer(missing, question);
        expect(graded.correct, `${question.id} ${missing}`).toBe(!required);
        expect(graded.feedback?.kind, `${question.id} ${missing}`).toBe(required ? 'note' : 'nudge');
        if (!required) { expect(graded.feedback?.message['vi']).toContain(answer); nudged += 1; }
      }
    }
    expect(nudged).toBeGreaterThan(10);
    const drop = gradeAnswer('저 베트남 사람이에요', find('t1-which-country-translate-vn'));
    expect(drop).toMatchObject({ correct: true, feedback: { kind: 'nudge' } });
    expect(drop.feedback?.message['vi']).toContain('저는 베트남 사람이에요');
    expect(accepts('t1-which-country-translate-vn', '베트남 사람이에요')).toBe(true);
  });

  it('합니다체 where the prompt asks for -요 is accepted with a note showing the -요 form; 반말 stays wrong with a note (default policy, owner to confirm)', () => {
    let formalChecked = 0;
    for (const question of typed) {
      if (!String((question.prompt as { vi?: string }).vi).includes('kết thúc bằng -요')) continue;
      for (const answer of question.acceptedAnswers) {
        const match = /(이에요|예요)$/u.exec(answer);
        if (match === null) continue;
        const stem = answer.slice(0, -match[1]!.length);
        const isQuestion = question.extensions?.['ko:speech-act'] === 'question';
        const formalAnswer = isQuestion ? (stem.endsWith('뭐') ? `${stem.slice(0,-1)}뭡니까` : `${stem}입니까`) : `${stem}입니다`;
        const formal = gradeAnswer(formalAnswer, question);
        // 뭐입니다 is not a Korean sentence (the formal question is 뭡니까), so no 합니다체 nudge after 뭐.
        if (stem.endsWith('뭐') && !isQuestion) expect(gradeAnswer(`${stem}입니다`, question).correct, `${question.id} ${stem}입니다`).toBe(false);
        else if (!isVariant(question, formalAnswer)) {
          expect(formal, `${question.id} ${stem}입니다`).toMatchObject({ correct: true, feedback: { kind: 'nudge' } });
          expect(formal.feedback?.message['vi']).toContain(answer);
          formalChecked += 1;
        }
        const casual = gradeAnswer(`${stem}${match[1] === '이에요' ? '이야' : '야'}`, question);
        expect(casual, `${question.id} 반말`).toMatchObject({ correct: false, feedback: { kind: 'note' } });
      }
    }
    expect(formalChecked).toBeGreaterThan(20);
    expect(accepts('t1-which-country-translate-vn', '저는 베트남 사람입니다')).toBe(true);
  });

  it('the misspellings 에요 / 이예요 / 뭐에요 are wrong and the note shows the standard spelling', () => {
    const nurse = gradeAnswer('간호사에요', find('t1-copula-translate-nurse'));
    expect(nurse).toMatchObject({ correct: false, feedback: { kind: 'note' } });
    expect(nurse.feedback?.message['vi']).toContain('간호사예요');
    const mwo = gradeAnswer('이름이 뭐에요', find('t1-ask-name-translate-ask'));
    expect(mwo).toMatchObject({ correct: false, feedback: { kind: 'note' } });
    expect(mwo.feedback?.message['vi']).toContain('뭐예요');
    expect(gradeAnswer('학생예요', find('t1-copula-listen-student')).feedback).toBeUndefined();
  });

  it('every sentence is accepted with a different punctuation mark between its sentences, wrong content is not (Blocker 1 regression)', () => {
    let checked = 0;
    for (const question of typed) {
      for (const answer of question.acceptedAnswers) {
        const words = answer.split(' ');
        for (let cut = 1; cut < words.length; cut += 1) {
          for (const mark of ['. ', '? ', '! ', '~ ', ', ']) {
            expect(gradeAnswer(`${words.slice(0, cut).join(' ')}${mark}${words.slice(cut).join(' ')}.`, question).correct, `${question.id} ${answer} ${mark}`).toBe(true);
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(300);
    for (const input of ['저는 태국 사람이에요. 은행원이에요.', '네. 은행원이에요.', '네, 은행원이에요.']) expect(accepts(input.startsWith('네') ? 't1-yes-no-translate-yes-bank' : 't1-countries-jobs-translate-thai-bank', input), input).toBe(true);
    expect(accepts('t1-countries-jobs-translate-thai-bank', '저는 태국 사람이에요. 군인이에요.')).toBe(false);
    expect(accepts('t1-yes-no-translate-yes-bank', '아니요. 은행원이에요.')).toBe(false);
  });

  it('accepts the natural variants: 반갑습니다 as the reply, 제 이름은 ... and 제 친구는 ..., and the subject-less listening dictation', () => {
    expect(accepts('t1-day2-b-type-reply', '네, 안녕하세요. 반갑습니다.')).toBe(true);
    expect(accepts('t1-day2-b-type-reply', '네, 안녕하세요. 만나서 반갑습니다.')).toBe(true);
    expect(accepts('t1-day2-b-type-reply', '안녕하세요. 만나서 반갑습니다.')).toBe(false);
    expect(accepts('t1-day4-b-type-intro-sujin', '안녕하세요. 제 이름은 수진이에요. 일본 사람이에요.')).toBe(true);
    expect(accepts('t1-intro-write-intro-2', '안녕하세요. 제 이름은 마이예요. 학생이에요.')).toBe(true);
    expect(accepts('t1-ask-name-review-friend-nurse', '제 친구는 간호사예요')).toBe(true);
    expect(accepts('t1-day4-a-listen-english', '영국 사람이에요')).toBe(false);
    expect(accepts('t1-day4-a-listen-english', '저는 영국 사람이에요')).toBe(true);
  });
});

describe('T1 grading regression: word order and wrong content', () => {
  it('rejects the Vietnamese word order and a missing 사람 in a nationality, and a dropped 이/예요', () => {
    for (const wrong of ['저는 사람 베트남이에요', '저는 베트남이에요', '저는 베트남 사람', '베트남 사람', '사람 베트남 저는이에요']) expect(accepts('t1-which-country-translate-vn', wrong), wrong).toBe(false);
    expect(accepts('t1-copula-translate-police', '이에요 경찰')).toBe(false);
    expect(accepts('t1-countries-jobs-listen-australia', '호주이에요')).toBe(false);
    expect(accepts('t1-which-country-translate-ask', '어느 사람이에요')).toBe(false);
    expect(accepts('t1-which-country-translate-ask', '어느 나라 사람이에요?')).toBe(true);
  });

  it('rejects a different noun, 네 for 아니요, and a missing 네 / 아니요 in the short replies', () => {
    expect(accepts('t1-yes-no-translate-yes-bank', '네, 은행원이에요.')).toBe(true);
    for (const wrong of ['아니요 은행원이에요', '은행원이에요', '네 기자예요', '네 은행원예요']) expect(accepts('t1-yes-no-translate-yes-bank', wrong), wrong).toBe(false);
    expect(accepts('t1-yes-no-translate-no-homemaker', '아니요, 주부예요')).toBe(true);
    for (const wrong of ['네 주부예요', '주부예요', '아니요 주부이예요']) expect(accepts('t1-yes-no-translate-no-homemaker', wrong), wrong).toBe(false);
  });

  it('keeps names with and without a final consonant apart: 마이예요 / 지은이에요, and never accepts the English-style spelling', () => {
    expect(accepts('t1-day3-a-type-jieun', '제 이름은 지은이에요')).toBe(true);
    expect(gradeAnswer('제 이름 지은이에요', find('t1-day3-a-type-jieun')).feedback?.kind).toBe('nudge');
    for (const wrong of ['제 이름은 지은예요', '제 이름은 지은이예요', '제 이름은 Jieun이에요', '이름은 지은이에요']) expect(accepts('t1-day3-a-type-jieun', wrong), wrong).toBe(false);
    expect(accepts('t1-intro-review-name-mai', '제 이름은 마이예요')).toBe(true);
    expect(accepts('t1-intro-review-name-mai', '제 이름은 마이이에요')).toBe(true);
  });

  it('rejects the RR and the Vietnamese gloss as answers to any hangul-mode item', () => {
    for (const question of typed) {
      const answer = question.acceptedAnswers[0]!;
      const rr = romanizeSyllables(answer.replace(/ /gu, ''));
      for (const input of [rr, rr.toUpperCase(), 'Là học sinh', '']) expect(gradeAnswer(input, question).correct, `${question.id} ${input}`).toBe(false);
    }
  });

  it('keeps the dictation items decided by the spelling: a reading-style spelling of the spoken sentence is wrong', () => {
    expect(accepts('t1-copula-listen-student', '학생이에요')).toBe(true);
    for (const wrong of ['학쌩이에요', '학생니에요']) expect(accepts('t1-copula-listen-student', wrong), wrong).toBe(false);
    expect(accepts('t1-greetings-listen-help', '잘 부탁드립니다')).toBe(true);
    for (const wrong of ['잘 부탁드림니다', '잘 부탁 드립니다 요']) expect(accepts('t1-greetings-listen-help', wrong), wrong).toBe(false);
  });
});

describe('T1 grading regression: choice items grade by index only', () => {
  it('accepts the stored index and nothing else, whatever the option text', () => {
    for (const question of all.filter((item) => item.kind === 'choice')) {
      if (question.kind !== 'choice') continue;
      for (const wrong of [-1, 3, 'x', '이에요', null]) expect(gradeAnswer(wrong as never, question).correct, question.id).toBe(false);
      expect(gradeAnswer(question.correctIndex, question).correct, question.id).toBe(true);
    }
  });
});
