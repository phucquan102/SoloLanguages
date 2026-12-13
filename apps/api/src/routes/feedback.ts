import { adminAccountParams, adminPage } from '@solo/api-contract/admin';
import { feedbackInput, messageParams } from '@solo/api-contract/feedback';
import type { FeedbackAuthor, FeedbackHistory, FeedbackInbox, FeedbackMessage } from '@solo/api-contract/feedback';
import type { FeedbackRepository } from '@solo/db';
import { Hono } from 'hono';
import type { Context } from 'hono';
import { ApiError } from '../errors.ts';
import { body } from '../http.ts';
import type { ApiEnv } from '../types.ts';

const historySize = 40;
const inboxSize = 20;

interface FeedbackServices {
  readonly feedback: FeedbackRepository | undefined;
  readonly now: () => Date;
}

function asMessage(row: Awaited<ReturnType<FeedbackRepository['history']>>[number]): FeedbackMessage {
  return { id: row.id.toString(), body: row.body, author: row.author, createdAt: row.createdAt.toISOString() };
}

export function feedbackRoutes({ feedback, now }: FeedbackServices, author: FeedbackAuthor) {
  const app = new Hono<ApiEnv>();
  const repository = () => {
    if (!feedback) throw new ApiError(503, 'feedback_unavailable', 'Feedback is unavailable');
    return feedback;
  };
  const userId = (c: Context<ApiEnv>) => {
    if (author === 'learner') return c.get('account')!.id;
    const route = adminAccountParams.safeParse(c.req.param());
    if (!route.success) throw new ApiError(404, 'thread_not_found', 'Conversation not found');
    return route.data.userId;
  };
  if (author === 'admin') {
    app.get('/threads', async (c) => {
      const page = adminPage.safeParse(c.req.query('page'));
      if (!page.success) throw new ApiError(422, 'invalid_page', 'Invalid page number');
      const threads = await repository().inbox(inboxSize + 1, ((page.data ?? 1) - 1) * inboxSize);
      const inbox: FeedbackInbox = {
        threads: threads.slice(0, inboxSize).map((thread) => ({ ...thread, updatedAt: thread.updatedAt.toISOString() })),
        hasNext: threads.length > inboxSize,
      };
      return c.json(inbox);
    });
  }
  const path = author === 'learner' ? '/messages' : '/:userId/messages';
  app.get(path, async (c) => {
    const id = userId(c);
    const parsed = messageParams.safeParse(c.req.query());
    if (!parsed.success) throw new ApiError(422, 'invalid_page', 'Invalid message cursor');
    const db = repository();
    if (author === 'admin' && !await db.threadExists(id)) throw new ApiError(404, 'thread_not_found', 'Conversation not found');
    const rows = await db.history(id, historySize + 1, parsed.data.before);
    const messages = rows.slice(0, historySize).map(asMessage);
    const history: FeedbackHistory = {
      before: rows.length > historySize ? messages.at(-1)!.id : null,
      messages: messages.reverse(),
    };
    return c.json(history);
  });
  app.post(path, async (c) => {
    const result = await repository().send({
      ...await body(c, feedbackInput), userId: userId(c), author, createdAt: now(),
    });
    if (result.kind === 'saved') return c.json(asMessage(result.message), 201);
    if (result.kind === 'conflict') throw new ApiError(409, 'message_conflict', 'Message ID was already used');
    if (result.kind === 'limited') {
      c.header('Retry-After', '60');
      throw new ApiError(429, 'feedback_rate_limited', 'Too many messages; try again shortly');
    }
    throw new ApiError(404, 'thread_not_found', 'Conversation not found');
  });
  return app;
}
