import { z } from 'zod';

export const feedbackMaxLength = 2_000;
export const feedbackInput = z.object({
  clientId: z.uuid(),
  body: z.string().trim().min(1).max(feedbackMaxLength).refine((body) => !body.includes('\0')),
});
export const messageParams = z.object({
  before: z.string().regex(/^[1-9]\d{0,18}$/u).transform(BigInt)
    .refine((id) => id <= 9_223_372_036_854_775_807n).optional(),
});

export type FeedbackAuthor = 'learner' | 'admin';

export interface FeedbackMessage {
  readonly id: string;
  readonly author: FeedbackAuthor;
  readonly body: string;
  readonly createdAt: string;
}

export interface FeedbackHistory {
  readonly messages: readonly FeedbackMessage[];
  readonly before: string | null;
}

export interface FeedbackThread {
  readonly userId: string;
  readonly email: string;
  readonly displayName: string | null;
  readonly updatedAt: string;
  readonly lastAuthor: FeedbackAuthor;
}

export interface FeedbackInbox {
  readonly threads: readonly FeedbackThread[];
  readonly hasNext: boolean;
}
