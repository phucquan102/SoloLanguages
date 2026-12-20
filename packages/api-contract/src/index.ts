import { z } from 'zod';
import type { CourseState, CourseStats, GradeOutcome, Profile, Progress, Streak, TestScore } from '@solo/core';

/** Every non-2xx response from the API has this shape. */
export const errorResponse = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string().optional(),
  }),
});
export type ErrorResponse = z.infer<typeof errorResponse>;

export const healthResponse = z.object({ status: z.literal('ok') });
export type HealthResponse = z.infer<typeof healthResponse>;

export const readyResponse = z.object({ status: z.enum(['ready', 'unavailable']) });
export type ReadyResponse = z.infer<typeof readyResponse>;

const identifier = z.string().min(1).max(128).regex(/^[a-zA-Z0-9][a-zA-Z0-9:_-]*$/u);
export const courseParams = z.object({ language: z.string().regex(/^[a-z]{2,3}$/u), course: identifier });
export const credentials = z.strictObject({
  email: z.email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(12).max(128),
});
export const registration = credentials.extend({ displayName: z.string().min(2).max(100) });
export const revision = z.number().int().min(0).max(2_147_483_646);
export const answer = z.strictObject({ questionId: identifier, input: z.union([z.string().max(4000), z.number().int().min(0).max(1000)]) });
export const submission = z.strictObject({ revision, answers: z.array(answer).max(200) });
export const placementSubmission=submission.extend({answers:z.array(answer).max(16),testId:identifier,usedTranscript:z.boolean().optional()});
export const startingPointUpdate=z.strictObject({revision,dayId:identifier,source:z.enum(['manual','assessment'])});
export const profileUpdate = z.strictObject({
  revision,
  displayName: z.string().min(2).max(100).optional(),
  course: courseParams.optional(),
  goal: z.strictObject({ ...courseParams.shape, targetStageId: identifier, minutesPerDay: z.union([z.literal(15), z.literal(25), z.literal(30), z.literal(45), z.literal(60)]) }).optional(),
  onboarded: z.boolean().optional(),
});
export const vocabularyUpdate = z.strictObject({ revision, vocabId: identifier, state: z.enum(['reviewing', 'paused']) });
export const vocabularyAddition = z.strictObject({ revision, vocabId: identifier });
export const reviewSubmission = z.strictObject({ revision, vocabId: identifier, input: z.string().min(1).max(4000), daily: z.literal(true).optional() });
export const reviewChoiceSubmission = z.strictObject({ revision, vocabId: identifier, selectedId: identifier });
export const recallSubmission = z.strictObject({ revision, vocabId: identifier, rating: z.enum(['again', 'hard', 'good', 'easy']) });
export const writingSubmission = z.strictObject({ revision, vocabId: identifier });
export const errorDismissal = z.strictObject({ revision, key: z.string().min(1).max(256) });
export const progressReset = z.strictObject({ revision });

export type Submission = z.infer<typeof submission>;
export type ProfileUpdate = z.infer<typeof profileUpdate>;

export interface AuthResponse { user: { id: string; email: string; googleLinked?: true; isAdmin?: true }; profile: { data: Profile; revision: number } }
export interface LearningSnapshot { progress: Progress; streak: Streak; revision: number; today: string }
export interface LearningResponse extends LearningSnapshot { schedule: CourseState; stats: CourseStats }
export type LessonResponse<State extends LearningSnapshot = LearningResponse> = State & { completed: boolean; answers: readonly (GradeOutcome & { questionId: string })[] };
export type TestResponse<State extends LearningSnapshot = LearningResponse> = State & { score: TestScore; answers: readonly (GradeOutcome & { questionId: string })[] };
export type ReviewResponse<State extends LearningSnapshot = LearningResponse> = State & { answer: GradeOutcome };

export { validateWritingFeedback, writingCriteria, writingFeedbackBody, writingFeedbackInput } from './writing-feedback.ts';
export type { WritingFeedback, WritingFeedbackInput } from './writing-feedback.ts';
