import { publicAccount } from '../sessions.ts';
import { Hono } from 'hono';
import type { Context } from 'hono';
import { courseParams, errorDismissal, profileUpdate, progressReset, recallSubmission, reviewChoiceSubmission, reviewSubmission, submission, vocabularyAddition, vocabularyUpdate, writingSubmission } from '@solo/api-contract';
import { checkDisplayName, computeCourseState, computeCourseStats, findQuestAccess, findTestAccess, goalStages, isReviewPending, own, profileReducer, progressReducer, recordStudy, resolveQuestLessons, resolveTestQuestions } from '@solo/core';
import type { StudyCourse } from '@solo/course-catalog';
import type { LearningState } from '@solo/db';
import { ApiError } from '../errors.ts';
import {placementSubmission,startingPointUpdate} from '@solo/api-contract';
import {evaluatePlacement,quickPlacement} from '@solo/core';
import { body } from '../http.ts';
import { publicQuestion, submitLesson, submitReview, submitTest } from '../learning.ts';
import type { ApiEnv, Services } from '../types.ts';

export function studyRoutes({ env, repository, courses, now }: Services) {
  const app = new Hono<ApiEnv>();
  const courseOf = (params: unknown): StudyCourse => {
    const parsed = courseParams.safeParse(params);
    if (!parsed.success) throw new ApiError(404, 'not_found', 'Course not found');
    const course = courses.find((item) => item.language === parsed.data.language && item.course === parsed.data.course);
    if (!course) throw new ApiError(404, 'not_found', 'Course not found');
    return course;
  };
  const currentDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: env.STUDY_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now());
  const describeState = (c: Context<ApiEnv>, course: StudyCourse, state: LearningState) => {
    const snapshot = { ...state, today: currentDate() };
    // Older clients keep the expanded representation. The web app rebuilds it from
    // its versioned course index, while every mutation still uses the server index.
    if (c.req.query('view') === 'compact') return snapshot;
    const schedule = computeCourseState(course.index, state.progress);
    return { ...snapshot, schedule, stats: computeCourseStats(course.index, state.progress, schedule) };
  };
  const conflict = () => new ApiError(409, 'revision_conflict', 'State changed on another device; reload before submitting again');

  app.get('/me', async (c) => {
    const account = c.get('account');
    return c.json({ user: publicAccount(account, env), profile: await repository.readProfile(account.id) });
  });
  app.patch('/me/profile', async (c) => {
    const input = await body(c, profileUpdate);
    const userId = c.get('account').id;
    const previous = await repository.readProfile(userId);
    if (input.revision !== previous.revision) throw conflict();
    let profile = previous.data;
    if (input.displayName !== undefined) {
      if (checkDisplayName(input.displayName) !== 'ok') throw new ApiError(422, 'invalid_name', 'Display name must contain 2 to 24 characters');
      profile = profileReducer(profile, { type: 'rename', displayName: input.displayName });
    }
    if (input.course) {
      // Vietnamese reading uses device progress and is not an indexed study pack.
      if (input.course.language !== 'vi' || input.course.course !== 'primary') courseOf(input.course);
      profile = profileReducer(profile, { type: 'select-course', course: input.course });
    }
    if (input.goal) {
      const goal = input.goal;
      const course = courseOf(goal);
      if (!goalStages(course.index).some((stage) => stage.id === goal.targetStageId)) throw new ApiError(422, 'invalid_goal', 'Choose a goal with a complete learning path');
      profile = profileReducer(profile, { type: 'set-goal', course: goal, goal });
    }
    if (input.onboarded !== undefined) {
      if (input.onboarded && !profile.course) throw new ApiError(422, 'course_required', 'Choose a course before finishing onboarding');
      profile = { ...profile, onboarded: input.onboarded };
    }
    const saved = await repository.updateProfile(userId, input.revision, profile);
    if (!saved) throw conflict();
    return c.json(saved);
  });

  app.get('/courses/:language/:course/progress', async (c) => {
    const course = courseOf(c.req.param());
    return c.json(describeState(c, course, await repository.readLearning(c.get('account').id, course)));
  });
  app.post('/courses/:language/:course/placement',async c=>{
    const course=courseOf(c.req.param()),input=await body(c,placementSubmission);
    const plan=quickPlacement(course.index,course.module.placement);
    if(!plan||plan.testId!==input.testId)throw new ApiError(422,'placement_unavailable','Reload the current placement test');
    let result;
    try{result=evaluatePlacement(course.index,plan,input.answers,course.grader);}catch{throw new ApiError(422,'invalid_answers','Supply the ordered placement answers');}
    if(!result.complete)throw new ApiError(422,'incomplete_placement','Complete the placement screen first');
    const saved={testId:result.testId,recommendedDayId:result.recommendedDayId,bands:result.bands,usedTranscript:input.usedTranscript??false};
    const state=await repository.updateLearning(c.get('account').id,course,input.revision,previous=>({...previous,progress:progressReducer(previous.progress,{type:'placement-evaluated',result:saved,at:currentDate()})}));
    if(!state)throw conflict();return c.json(describeState(c,course,state));
  });
  app.patch('/courses/:language/:course/starting-point',async c=>{
    const course=courseOf(c.req.param()),input=await body(c,startingPointUpdate);
    if(!course.index.days.some(day=>day.id===input.dayId))throw new ApiError(422,'invalid_starting_point','Choose an authored day of this course');
    const state=await repository.updateLearning(c.get('account').id,course,input.revision,previous=>{
      if(input.source==='assessment'&&previous.progress.placement?.recommendedDayId!==input.dayId)throw new ApiError(422,'invalid_starting_point','Choose a saved recommendation or select manually');
      return {...previous,progress:progressReducer(previous.progress,{type:'starting-point-set',dayId:input.dayId,source:input.source,at:currentDate()})};
    });
    if(!state)throw conflict();return c.json(describeState(c,course,state));
  });
  app.get('/courses/:language/:course/quests/:questId', async (c) => {
    const course = courseOf(c.req.param());
    const state = await repository.readLearning(c.get('account').id, course);
    const questId = c.req.param('questId');
    const access = findQuestAccess(computeCourseState(course.index, state.progress), questId);
    const quest = course.index.quests.get(questId);
    if (!quest || !access) throw new ApiError(404, 'not_found', 'Quest not found');
    if (access.status === 'locked') throw new ApiError(403, 'lesson_locked', 'Complete earlier tasks first');
    const { lessons, missing } = resolveQuestLessons(course.index, quest);
    if (missing.length) throw new ApiError(503, 'content_unavailable', 'Lesson content is incomplete');
    return c.json({ quest, revision: state.revision, lessons: lessons.map(({ id, titles, blocks, vocabIds, skill, stageId, review, questions }) =>
      ({ id, titles, blocks, vocabIds, skill, stageId, review, questions: questions.map(publicQuestion) })) });
  });
  app.get('/courses/:language/:course/tests/:testId', async (c) => {
    const course = courseOf(c.req.param());
    const state = await repository.readLearning(c.get('account').id, course);
    const testId = c.req.param('testId');
    const access = findTestAccess(computeCourseState(course.index, state.progress), testId);
    const test = course.index.tests.get(testId);
    if (!test || !access) throw new ApiError(404, 'not_found', 'Test not found');
    if (!access.open) throw new ApiError(403, 'test_locked', 'Complete main tasks first');
    const { questions, missing } = resolveTestQuestions(course.index, test);
    if (missing.length) throw new ApiError(503, 'content_unavailable', 'Test content is incomplete');
    return c.json({ id: test.id, kind: test.kind, passRatio: test.passRatio, ...(test.exam?{exam:test.exam}:{}), revision: state.revision, questions: questions.map(publicQuestion) });
  });

  app.post('/courses/:language/:course/quests/:questId/lessons/:lessonId/submit', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, submission);
    let result: ReturnType<typeof submitLesson> | undefined;
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => {
      result = submitLesson(course, previous, c.req.param('questId'), c.req.param('lessonId'), input, currentDate());
      return result.state;
    });
    if (!state) throw conflict();
    return c.json({ answers: result!.answers, completed: result!.completed, ...describeState(c, course, state) });
  });
  app.post('/courses/:language/:course/tests/:testId/submit', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, submission);
    let result: ReturnType<typeof submitTest> | undefined;
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => {
      result = submitTest(course, previous, c.req.param('testId'), input, currentDate());
      return result.state;
    });
    if (!state) throw conflict();
    return c.json({ answers: result!.answers, score: result!.score, ...describeState(c, course, state) });
  });
  app.post('/courses/:language/:course/vocabulary', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, vocabularyAddition);
    const word = course.pack.vocab.find(({ id }) => id === input.vocabId);
    if (!word || (word.stageId !== undefined && !course.index.stages.some(({ id }) => id === word.stageId))) {
      throw new ApiError(404, 'not_found', 'Word not found in this course');
    }
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => ({
      ...previous,
      progress: progressReducer(previous.progress, { type: 'vocab-added', vocabId: word.id, at: currentDate() }),
    }));
    if (!state) throw conflict();
    return c.json(describeState(c, course, state));
  });
  app.patch('/courses/:language/:course/vocabulary', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, vocabularyUpdate);
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => {
      if (!own(previous.progress.vocab, input.vocabId)) throw new ApiError(404, 'not_found', 'Learned word not found');
      return { ...previous, progress: progressReducer(previous.progress, { type: 'vocab-state', vocabId: input.vocabId, state: input.state }) };
    });
    if (!state) throw conflict();
    return c.json(describeState(c, course, state));
  });
  app.post('/courses/:language/:course/reviews', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, reviewSubmission);
    let result: ReturnType<typeof submitReview> | undefined;
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => {
      result = submitReview(course, previous, input.vocabId, input.input, currentDate(), input.daily);
      return result.state;
    });
    if (!state) throw conflict();
    return c.json({ answer: result!.answer, ...describeState(c, course, state) });
  });
  app.post('/courses/:language/:course/review-choices', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, reviewChoiceSubmission);
    const today = currentDate();
    const correct = input.selectedId === input.vocabId;
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => {
      const word = own(previous.progress.vocab, input.vocabId);
      if (!word || word.state !== 'reviewing' || !own(previous.progress.vocab, input.selectedId)) {
        throw new ApiError(422, 'invalid_review_word', 'Choose a word from the active review session');
      }
      if (!isReviewPending(word, today)) return previous;
      return { ...previous, progress: progressReducer(previous.progress, { type: 'review-answered', vocabId: input.vocabId, correct, at: today }),
        streak: recordStudy(previous.streak, today) };
    });
    if (!state) throw conflict();
    return c.json({ answer: { correct }, ...describeState(c, course, state) });
  });
  app.post('/courses/:language/:course/recall', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, recallSubmission);
    const today = currentDate();
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => {
      const progress = progressReducer(previous.progress, { type: 'recall-rated', vocabId: input.vocabId, rating: input.rating, at: today });
      return progress === previous.progress ? previous : { ...previous, progress, streak: recordStudy(previous.streak, today) };
    });
    if (!state) throw conflict();
    return c.json(describeState(c, course, state));
  });
  app.post('/courses/:language/:course/writing', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, writingSubmission);
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => {
      if (!own(previous.progress.vocab, input.vocabId)) throw new ApiError(404, 'not_found', 'Learned word not found');
      return { ...previous, progress: progressReducer(previous.progress, { type: 'writing-practised', vocabId: input.vocabId, at: currentDate() }) };
    });
    if (!state) throw conflict();
    return c.json(describeState(c, course, state));
  });
  app.patch('/courses/:language/:course/errors', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, errorDismissal);
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => ({ ...previous,
      progress: progressReducer(previous.progress, { type: 'error-dismiss', key: input.key }),
    }));
    if (!state) throw conflict();
    return c.json(describeState(c, course, state));
  });
  app.post('/courses/:language/:course/reset', async (c) => {
    const course = courseOf(c.req.param());
    const input = await body(c, progressReset);
    const state = await repository.updateLearning(c.get('account').id, course, input.revision, (previous) => ({ ...previous,
      progress: progressReducer(previous.progress, { type: 'reset' }),
    }));
    if (!state) throw conflict();
    return c.json(describeState(c, course, state));
  });
  return app;
}
