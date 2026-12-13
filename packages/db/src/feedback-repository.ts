import { and, desc, eq, gte, lt, sql } from 'drizzle-orm';
import type { Db } from './index.ts';
import { feedbackMessages, feedbackThreads, userProfile, users } from './schema.ts';

type Message = Pick<typeof feedbackMessages.$inferSelect, 'id' | 'author' | 'body' | 'createdAt'>;
type Author = Message['author'];
type Thread = typeof feedbackThreads.$inferSelect & { email: string; displayName: string | null };
type MessageInput = Pick<typeof feedbackMessages.$inferInsert, 'author' | 'body' | 'clientId' | 'userId' | 'createdAt'>;

export interface FeedbackRepository {
  history(userId: string, limit: number, before?: bigint): Promise<Message[]>;
  inbox(limit: number, offset: number): Promise<Thread[]>;
  threadExists(userId: string): Promise<boolean>;
  send(input: MessageInput): Promise<
    { kind: 'saved'; message: Message } | { kind: 'missing' | 'limited' | 'conflict' }
  >;
}

const messageFields = {
  id: feedbackMessages.id, author: feedbackMessages.author,
  body: feedbackMessages.body, createdAt: feedbackMessages.createdAt,
};

export function createFeedbackRepository(db: Db): FeedbackRepository {
  return {
    history: (userId, limit, before) => db.select(messageFields).from(feedbackMessages)
      .where(and(eq(feedbackMessages.userId, userId), before === undefined ? undefined : lt(feedbackMessages.id, before)))
      .orderBy(desc(feedbackMessages.id)).limit(limit),
    inbox: (limit, offset) => db.select({
      userId: feedbackThreads.userId, updatedAt: feedbackThreads.updatedAt, lastAuthor: feedbackThreads.lastAuthor,
      email: users.email, displayName: sql<string | null>`nullif(${userProfile.data} ->> 'displayName', '')`,
    }).from(feedbackThreads).innerJoin(users, eq(users.id, feedbackThreads.userId))
      .leftJoin(userProfile, eq(userProfile.userId, users.id))
      .orderBy(desc(feedbackThreads.updatedAt), desc(feedbackThreads.userId)).limit(limit).offset(offset),
    async threadExists(userId) {
      const [thread] = await db.select({ userId: feedbackThreads.userId }).from(feedbackThreads).where(eq(feedbackThreads.userId, userId));
      return Boolean(thread);
    },
    send: (input) => db.transaction(async (tx) => {
      const { userId, author, createdAt } = input;
      if (author === 'learner') {
        const [account] = await tx.select({ suspendedAt: users.suspendedAt }).from(users).where(eq(users.id, userId)).for('update');
        if (!account || account.suspendedAt) return { kind: 'missing' };
        await tx.insert(feedbackThreads).values({ userId, updatedAt: createdAt, lastAuthor: author }).onConflictDoNothing();
      }
      const [thread] = await tx.select({ updatedAt: feedbackThreads.updatedAt }).from(feedbackThreads)
        .where(eq(feedbackThreads.userId, userId)).for('update');
      if (!thread) return { kind: 'missing' };
      const matchAuthor = (role: Author) => and(eq(feedbackMessages.userId, userId), eq(feedbackMessages.author, role));
      const [previous] = await tx.select(messageFields).from(feedbackMessages).where(and(
        matchAuthor(author), eq(feedbackMessages.clientId, input.clientId),
      ));
      if (previous) return previous.body === input.body ? { kind: 'saved', message: previous } : { kind: 'conflict' };
      if (author === 'learner') {
        const recent = await tx.select({ id: feedbackMessages.id }).from(feedbackMessages)
          .where(and(matchAuthor(author), gte(feedbackMessages.createdAt, new Date(createdAt.getTime() - 60_000)))).limit(15);
        if (recent.length === 15) return { kind: 'limited' };
      }
      const updatedAt = new Date(Math.max(createdAt.getTime(), thread.updatedAt.getTime()));
      const [message] = await tx.insert(feedbackMessages).values({ ...input, createdAt: updatedAt }).returning(messageFields);
      await tx.update(feedbackThreads).set({ updatedAt, lastAuthor: author }).where(eq(feedbackThreads.userId, userId));
      return { kind: 'saved', message: message! };
    }),
  };
}
