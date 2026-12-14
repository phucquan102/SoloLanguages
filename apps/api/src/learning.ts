import { examScoreRecord } from '@solo/core';
import type { Question } from '@solo/content-schema';
import type { StudyCourse } from '@solo/course-catalog';
import type { Submission } from '@solo/api-contract';
import type { LearningState } from '@solo/db';
import { computeCourseState, findQuestAccess, findTestAccess, gradeOutcome, isReviewPending, own, progressReducer, recordStudy, resolveQuestLessons, resolveTestQuestions, scoreTest, typedQuestionFor } from '@solo/core';
import { ApiError } from './errors.ts';

export function gradeAnswers(course: StudyCourse, questions: readonly Question[], submission: Submission) {
  const inputs = new Map(submission.answers.map((answer) => [answer.questionId, answer.input]));
  if (inputs.size !== submission.answers.length || inputs.size !== questions.length || questions.some((question) => !inputs.has(question.id))) {
    throw new ApiError(422, 'invalid_answers', 'Supply exactly one answer for every question');
  }
  return questions.map((question) => ({
    questionId: question.id, ...gradeOutcome(course.grader, question, inputs.get(question.id)!), explanations: question.explanations,
  }));
}

export function submitLesson(course: StudyCourse, state: LearningState, questId: string, lessonId: string, body: Submission, today: string) {
  const access = findQuestAccess(computeCourseState(course.index, state.progress), questId);
  const quest = course.index.quests.get(questId);
  if (!quest || !access) throw new ApiError(404, 'not_found', 'Quest not found');
  if (access.status === 'locked') throw new ApiError(403, 'lesson_locked', 'Complete earlier tasks first');
  const { lessons, missing } = resolveQuestLessons(course.index, quest);
  const position = lessons.findIndex((lesson) => lesson.id === lessonId);
  if (position < 0) throw new ApiError(404, 'not_found', 'Lesson not found in this quest');
  if (missing.length) throw new ApiError(503, 'content_unavailable', 'Lesson content is incomplete');
  if (lessons.slice(0, position).some((lesson) => !own(state.progress.lessonsDone, lesson.id))) throw new ApiError(403, 'lesson_locked', 'Complete earlier lessons first');
  const lesson = lessons[position]!;
  const answers = gradeAnswers(course, lesson.questions, body);
  const completed = answers.every((answer) => answer.correct);
  const progress = completed ? progressReducer(state.progress, {
    type: 'lesson-completed', quest, lessonId, at: today, vocabIds: lesson.vocabIds ?? [],
  }) : state.progress;
  return { answers, completed, state: { ...state, progress, streak: completed ? recordStudy(state.streak, today) : state.streak } };
}

export function submitTest(course: StudyCourse, state: LearningState, testId: string, body: Submission, today: string) {
  const test = course.index.tests.get(testId);
  const access = findTestAccess(computeCourseState(course.index, state.progress), testId);
  if (!test || !access) throw new ApiError(404, 'not_found', 'Test not found');
  if (!access.open) throw new ApiError(403, 'test_locked', 'Complete main tasks first');
  const { questions, missing } = resolveTestQuestions(course.index, test);
  if (missing.length || questions.length === 0) throw new ApiError(503, 'content_unavailable', 'Test content is incomplete');
  const answers = gradeAnswers(course, questions, body);
  const score = scoreTest(answers, test.passRatio, test.exam);
  const examScore = examScoreRecord(score);
  const progress = progressReducer(state.progress, {
    type: 'test-submitted', testId, correct: score.correct, total: score.total, passed: score.passed,
      ...(examScore ? { examScore } : {}), wrongQuestionIds: score.wrongQuestionIds, at: today,
  });
  return { answers, score, state: { ...state, progress, streak: recordStudy(state.streak, today) } };
}

export function submitReview(course: StudyCourse, state: LearningState, vocabId: string, input: string, today: string, daily = false) {
  const word = course.pack.vocab.find((item) => item.id === vocabId);
  const learned = own(state.progress.vocab, vocabId);
  if (!word || !learned) throw new ApiError(404, 'not_found', 'Learned word not found');
  if (learned.state === 'paused') throw new ApiError(409, 'word_paused', 'Resume this word before reviewing');
  const answer = gradeOutcome(course.grader, typedQuestionFor(word.headword), input);
  if (daily && !isReviewPending(learned, today)) return { answer, state };
  return { answer, state: { ...state,
    progress: progressReducer(state.progress, { type: 'review-answered', vocabId, correct: answer.correct, at: today }),
    streak: recordStudy(state.streak, today),
  } };
}

/** Answer keys and grading extensions are only used inside the server. */
export function publicQuestion(question: Question) {
  return { id: question.id, kind: question.kind, prompt: question.prompt,
    ...(question.kind === 'choice' ? { options: question.options,...(question.optionImages?{optionImages:question.optionImages}:{}) } : {}),
    ...(question.stimulus ? { stimulus: question.stimulus } : {}),
    ...(question.passage !== undefined ? { passage: question.passage } : {}),
  };
}
