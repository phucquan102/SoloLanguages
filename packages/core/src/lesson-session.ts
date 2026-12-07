/** Lesson frame: Learn -> Practice -> Done. State machine only; the UI supplies grading results. */
import type { AnswerFeedback } from '@solo/language-sdk';

export type LessonPhase = 'learn' | 'practice' | 'done';
export type AnswerStatus = 'answering' | 'wrong' | 'correct';

export interface LessonSession {
  readonly phase: LessonPhase;
  readonly total: number;
  readonly index: number;
  readonly status: AnswerStatus;
  /** Wrong submissions so far, over the whole lesson. */
  readonly mistakes: number;
  /** Question ids answered wrong at least once ("needs review"). */
  readonly wrongIds: readonly string[];
  /** Wrong submissions on the current question; reset when moving on. */
  readonly attempts: number;
  /** Near-miss feedback of the last submission (nudge when accepted, note when wrong); cleared on retry and next. */
  readonly feedback?: AnswerFeedback | undefined;
  /** Session id used to seed option shuffling; fixed for the whole session. */
  readonly seed: string;
}

export type LessonAction =
  | { readonly type: 'start-practice' }
  | { readonly type: 'back-to-learn' }
  | { readonly type: 'submit'; readonly questionId: string; readonly correct: boolean; readonly feedback?: AnswerFeedback | undefined }
  | { readonly type: 'retry' }
  | { readonly type: 'next' };

export function startLesson(totalQuestions: number, seed = ''): LessonSession {
  return { phase: 'learn', total: Math.max(0, totalQuestions), index: 0, status: 'answering', mistakes: 0, wrongIds: [], attempts: 0, seed };
}

/** Number of wrong attempts after which the explanation is shown (it often reveals the answer). */
export const EXPLAIN_AFTER_WRONG = 2;

/** The explanation shows after a correct answer, or once the question was answered wrong twice. */
export const explanationVisible = (status: AnswerStatus, attempts: number): boolean => status === 'correct' || attempts >= EXPLAIN_AFTER_WRONG;

/** A wrong answer shows the explanation and must be retried; only a correct answer moves on. */
export function lessonReducer(state: LessonSession, action: LessonAction): LessonSession {
  switch (action.type) {
    case 'start-practice':
      if (state.phase !== 'learn') return state;
      return state.total === 0 ? { ...state, phase: 'done' } : { ...state, phase: 'practice', status: 'answering', attempts: 0 };
    case 'back-to-learn':
      return state.phase === 'practice' ? { ...state, phase: 'learn', status: 'answering', attempts: 0, feedback: undefined } : state;
    case 'submit':
      if (state.phase !== 'practice' || state.status !== 'answering') return state;
      if (action.correct) return { ...state, status: 'correct', feedback: action.feedback };
      return {
        ...state,
        status: 'wrong',
        feedback: action.feedback,
        mistakes: state.mistakes + 1,
        attempts: state.attempts + 1,
        wrongIds: state.wrongIds.includes(action.questionId) ? state.wrongIds : [...state.wrongIds, action.questionId],
      };
    case 'retry':
      return state.phase === 'practice' && state.status === 'wrong' ? { ...state, status: 'answering', feedback: undefined } : state;
    case 'next':
      if (state.phase !== 'practice' || state.status !== 'correct') return state;
      return state.index + 1 >= state.total ? { ...state, phase: 'done', status: 'answering', attempts: 0, feedback: undefined } : { ...state, index: state.index + 1, status: 'answering', attempts: 0, feedback: undefined };
  }
}

/** Daily Test run: every question is answered once, with no retry; the score is computed at the end. */
export interface TestSession {
  readonly total: number;
  readonly index: number;
  readonly answers: readonly { readonly questionId: string; readonly correct: boolean }[];
  readonly finished: boolean;
}

export type TestAction = { readonly type: 'answer'; readonly questionId: string; readonly correct: boolean };

export function startTest(totalQuestions: number): TestSession {
  const total = Math.max(0, totalQuestions);
  return { total, index: 0, answers: [], finished: total === 0 };
}

export function testReducer(state: TestSession, action: TestAction): TestSession {
  if (state.finished) return state;
  const answers = [...state.answers, { questionId: action.questionId, correct: action.correct }];
  const index = state.index + 1;
  return { ...state, answers, index, finished: index >= state.total };
}
