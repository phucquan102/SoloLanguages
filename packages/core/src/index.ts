export { resolveText, extractText } from './localized.ts';
export {quickPlacement,evaluatePlacement} from './placement.ts';
export type {QuickPlacement,PlacementCheckpoint,PlacementResult,PlacementEvaluation} from './placement.ts';
export type { LocalizedLike } from './localized.ts';
export { createGrader, gradeOutcome } from './grading.ts';
export type { AnswerInput, FeedbackGrader, GradeOutcome, Grader, GraderSource, ModuleGrade } from './grading.ts';
export { asContentPack, buildCourseIndex, isAiDraft, courseHasLessons, resolveQuestLessons, resolveTestQuestions } from './content.ts';
export type { CourseIndex, ResolvedLessons, ResolvedQuestions } from './content.ts';
export { DAILY_TEST_XP, DEFAULT_PASS_RATIO } from './rules.ts';
export { examScoreRecord, requiredCorrect, resolveThreshold, scoreTest } from './scoring.ts';
export type { ExamSectionScore, TestAnswer, TestScore } from './scoring.ts';
export { emptyProgress, isReviewPending, own, PROGRESS_VERSION, progressReducer, sanitizeProgress } from './progress.ts';
export type { Progress, ProgressAction, QuestCompletion, TestRecord } from './progress.ts';
export { currentStreak, daysBetween, emptyStreak, recordStudy, sanitizeStreak, toDateKey } from './streak.ts';
export type { Streak } from './streak.ts';
export { computeCourseState, computeDayState, findQuestAccess, findTestAccess } from './day.ts';
export type {
  CourseState, DayContext, DayPhase, DayState, NextReason, NextTask, QuestAccess, QuestEntry, TaskStatus, TestEntry, TestStatus,
} from './day.ts';
export { originalIndex, questionSeed, shuffleOrder } from './shuffle.ts';
export { EXPLAIN_AFTER_WRONG, explanationVisible, lessonReducer, startLesson, startTest, testReducer } from './lesson-session.ts';
export type { AnswerStatus, LessonAction, LessonPhase, LessonSession, TestAction, TestSession } from './lesson-session.ts';
export {
  checkDisplayName, DEFAULT_GOAL_MINUTES, emptyProfile, GOAL_MINUTES_OPTIONS, goalKey, resolveGoal, NAME_MAX, NAME_MIN, normalizeDisplayName, PROFILE_VERSION, profileReducer, sanitizeProfile,
} from './profile.ts';
export type { CourseGoal, NameCheck, Profile, ProfileAction, ProfileCourse } from './profile.ts';
export { computeCourseStats, percentOf } from './stats.ts';
export type { CourseStats, SkillStat, StageStatus, StageSummary, UnitGroup } from './stats.ts';
export { createMemoryStorage, createProgressStore, getLocalStorage, KEY_PREFIX, PROFILE_KEY, progressKey, STREAK_KEY } from './storage.ts';
export type { KeyValueStorage, LoadResult, LoadStatus, ProgressScope, ProgressStore } from './storage.ts';
export { selectVoice } from './speech.ts';
export { seededRandom } from './shuffle.ts';
export { addDays, BOX_COUNT, BOX_INTERVAL_DAYS, clampBox, initialSrs, intervalDays, isDue, reviewedSrs } from './srs.ts';
export type { RecallRating, SrsState } from './srs.ts';
export { questionErrorKey, wordErrorKey } from './progress.ts';
export type { ErrorEntry, ErrorSource, VocabEntry, VocabState } from './progress.ts';
export { dueCount, dueWords, learnedWords, pausedWords, reviewingWords, selectReviewIds } from './pool.ts';
export type { PoolEntry } from './pool.ts';
export {
  AUDIO_TYPES, buildQuiz, CLOZE_GAP, DEFAULT_SIZE, gradeQuizItem, isAudioType, isMatch, matchingResult, MIN_POOL, POINTS_PER_CORRECT, quizReducer,
  quizSummary, startQuiz, STREAK_BONUS, STREAK_BONUS_CAP, toQuizWord, typedQuestionFor,
} from './quiz.ts';
export type {
  BuildQuizOptions, QuizAction, QuizAnswer, QuizAnswerRecord, QuizBuild, QuizGrade, QuizItem, QuizMode, QuizSession, QuizSummary, QuizType, QuizWord,
} from './quiz.ts';
export { collectErrors } from './errors.ts';
export { audioKey } from './audio-key.ts';
export { computeGoalProgress, goalStages } from './goal.ts';
export type { GoalProgress } from './goal.ts';
export {newExamSession,reduceExamSession} from './exam-session.ts';
export type {ExamSession,ExamEvent} from './exam-session.ts';
