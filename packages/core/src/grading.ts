import type { Question } from '@solo/content-schema';
import type { AnswerFeedback, AnswerResult, TextTools } from '@solo/language-sdk';

/** A choice answer is the option index; a typed answer is text. */
export type AnswerInput = string | number;

/** Shape of the optional `gradeAnswer` a language module exports next to its default export. */
export type ModuleGrade = (input: unknown, question: Question) => AnswerResult;

export interface GraderSource {
  readonly grade?: ModuleGrade | undefined;
  readonly textTools: Pick<TextTools, 'compareAnswer'>;
}

/** A grading result with the optional near-miss feedback of the module (`AnswerResult.feedback`). */
export interface GradeOutcome {
  readonly correct: boolean;
  readonly feedback?: AnswerFeedback;
}

export type FeedbackGrader = (question: Question, input: AnswerInput) => GradeOutcome;

/** The boolean grader; `outcome` (set by `createGrader`) also returns the feedback. Plain functions are still valid graders. */
export type Grader = ((question: Question, input: AnswerInput) => boolean) & { readonly outcome?: FeedbackGrader };

const isFeedback = (value: unknown): value is AnswerFeedback => {
  if (typeof value !== 'object' || value === null) return false;
  const { kind, message } = value as { kind?: unknown; message?: unknown };
  return (kind === 'nudge' || kind === 'note') && typeof message === 'object' && message !== null
    && Object.values(message).length > 0 && Object.values(message).every((text) => typeof text === 'string');
};

/** Grades with feedback when the grader supports it, else falls back to its boolean result. Never throws. */
export function gradeOutcome(grader: Grader, question: Question, input: AnswerInput): GradeOutcome {
  try {
    return grader.outcome ? grader.outcome(question, input) : { correct: grader(question, input) };
  } catch {
    return { correct: false };
  }
}

/**
 * Uses the module's own grader when it has one, else `textTools.compareAnswer` for typed questions.
 * Fails closed: blank typed input, wrong input type and thrown errors are all "incorrect". The returned grader also has
 * `outcome`, which carries a well-formed `feedback` of the module through (otherwise it is dropped).
 */
export function createGrader({ grade, textTools }: GraderSource): Grader {
  const outcome: FeedbackGrader = (question, input) => {
    try {
      if (question.kind === 'choice') {
        if (typeof input !== 'number') return { correct: false };
        return grade ? fromResult(grade(input, question)) : { correct: input === question.correctIndex };
      }
      if (typeof input !== 'string' || input.trim() === '') return { correct: false };
      return fromResult(grade ? grade(input, question) : textTools.compareAnswer(input, question.acceptedAnswers));
    } catch {
      return { correct: false };
    }
  };
  return Object.assign((question: Question, input: AnswerInput) => outcome(question, input).correct, { outcome });
}

function fromResult(result: AnswerResult): GradeOutcome {
  const correct = result.correct === true;
  return isFeedback(result.feedback) ? { correct, feedback: result.feedback } : { correct };
}
