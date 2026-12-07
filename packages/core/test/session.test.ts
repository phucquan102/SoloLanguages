import { describe, expect, it } from 'vitest';
import { explanationVisible, lessonReducer, startLesson, startTest, testReducer } from '../src/index.ts';
import type { LessonAction, LessonSession } from '../src/index.ts';

const run = (state: LessonSession, ...actions: LessonAction[]) => actions.reduce(lessonReducer, state);

describe('lesson session (learn -> practice -> done)', () => {
  it('starts in learn and enters practice', () => {
    const s = startLesson(2);
    expect(s.phase).toBe('learn');
    expect(run(s, { type: 'start-practice' })).toMatchObject({ phase: 'practice', index: 0 });
  });
  it('ignores practice actions while learning', () => {
    const s = startLesson(2);
    expect(run(s, { type: 'submit', questionId: 'q', correct: true }, { type: 'next' })).toBe(s);
  });
  it('a wrong answer needs a retry and cannot advance', () => {
    let s = run(startLesson(2), { type: 'start-practice' }, { type: 'submit', questionId: 'q1', correct: false });
    expect(s).toMatchObject({ status: 'wrong', mistakes: 1, wrongIds: ['q1'] });
    expect(lessonReducer(s, { type: 'next' })).toBe(s);
    expect(lessonReducer(s, { type: 'submit', questionId: 'q1', correct: true })).toBe(s);
    s = lessonReducer(s, { type: 'retry' });
    expect(s.status).toBe('answering');
    s = run(s, { type: 'submit', questionId: 'q1', correct: true }, { type: 'next' });
    expect(s).toMatchObject({ index: 1, status: 'answering', mistakes: 1 });
  });
  it('records each wrong question once', () => {
    const s = run(startLesson(1), { type: 'start-practice' },
      { type: 'submit', questionId: 'q1', correct: false }, { type: 'retry' }, { type: 'submit', questionId: 'q1', correct: false });
    expect(s.wrongIds).toEqual(['q1']);
    expect(s.mistakes).toBe(2);
  });
  it('finishes after the last correct answer', () => {
    const s = run(startLesson(1), { type: 'start-practice' }, { type: 'submit', questionId: 'q1', correct: true }, { type: 'next' });
    expect(s.phase).toBe('done');
  });
  it('a lesson without questions goes straight to done', () => {
    expect(run(startLesson(0), { type: 'start-practice' }).phase).toBe('done');
  });
  it('can return to the learn step', () => {
    expect(run(startLesson(1), { type: 'start-practice' }, { type: 'back-to-learn' }).phase).toBe('learn');
  });
});

describe('test session', () => {
  it('collects one answer per question, no retries, and finishes at the end', () => {
    let s = startTest(2);
    s = testReducer(s, { type: 'answer', questionId: 'a', correct: false });
    expect(s.finished).toBe(false);
    s = testReducer(s, { type: 'answer', questionId: 'b', correct: true });
    expect(s).toMatchObject({ finished: true, index: 2 });
    expect(s.answers).toEqual([{ questionId: 'a', correct: false }, { questionId: 'b', correct: true }]);
    expect(testReducer(s, { type: 'answer', questionId: 'c', correct: true })).toBe(s);
  });
  it('an empty test is finished at once', () => expect(startTest(0).finished).toBe(true));
});

describe('wrong-answer flow', () => {
  it('hides the explanation after the first wrong attempt and shows it after the second', () => {
    let s = run(startLesson(2, 'sess'), { type: 'start-practice' }, { type: 'submit', questionId: 'q1', correct: false });
    expect(s).toMatchObject({ attempts: 1, seed: 'sess' });
    expect(explanationVisible(s.status, s.attempts)).toBe(false);
    s = run(s, { type: 'retry' });
    expect(explanationVisible(s.status, s.attempts)).toBe(false);
    s = run(s, { type: 'submit', questionId: 'q1', correct: false });
    expect(explanationVisible(s.status, s.attempts)).toBe(true);
    s = run(s, { type: 'retry' });
    expect(explanationVisible(s.status, s.attempts)).toBe(true);
  });
  it('shows the explanation after a correct answer and resets attempts on the next question', () => {
    let s = run(startLesson(2), { type: 'start-practice' }, { type: 'submit', questionId: 'q1', correct: false }, { type: 'retry' }, { type: 'submit', questionId: 'q1', correct: true });
    expect(explanationVisible(s.status, s.attempts)).toBe(true);
    s = run(s, { type: 'next' });
    expect(s.attempts).toBe(0);
  });
  it('resets attempts when returning to the lesson', () => {
    const s = run(startLesson(1), { type: 'start-practice' }, { type: 'submit', questionId: 'q1', correct: false }, { type: 'back-to-learn' });
    expect(s.attempts).toBe(0);
  });
});

describe('near-miss feedback in the lesson session', () => {
  it('returns from the lesson text to the question being practised rather than the first question',()=>{
    const before=run(startLesson(3),{type:'start-practice'},{type:'submit',questionId:'q1',correct:true},{type:'next'},{type:'submit',questionId:'q2',correct:false});
    const resumed=run(before,{type:'back-to-learn'},{type:'start-practice'});
    expect(resumed.phase).toBe('practice');
    expect(resumed.index).toBe(1);
    expect(resumed.mistakes).toBe(1);
    expect(resumed.wrongIds).toEqual(['q2']);
  });
  const feedback = { kind: 'nudge', message: { vi: 'Đúng nghĩa!' } } as const;
  it('keeps the feedback of the last submission and clears it on retry and next', () => {
    const start = lessonReducer(startLesson(2), { type: 'start-practice' });
    const wrong = lessonReducer(start, { type: 'submit', questionId: 'q1', correct: false, feedback: { kind: 'note', message: { vi: 'x' } } });
    expect(wrong.feedback?.kind).toBe('note');
    const retried = lessonReducer(wrong, { type: 'retry' });
    expect(retried.feedback).toBeUndefined();
    const right = lessonReducer(retried, { type: 'submit', questionId: 'q1', correct: true, feedback });
    expect(right).toMatchObject({ status: 'correct', feedback });
    expect(lessonReducer(right, { type: 'next' }).feedback).toBeUndefined();
    expect(lessonReducer(start, { type: 'submit', questionId: 'q1', correct: true }).feedback).toBeUndefined();
  });
});
