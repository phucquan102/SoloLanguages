import { sql } from 'drizzle-orm';
import { bigint, check, index, integer, jsonb, pgTable, primaryKey, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text().primaryKey(),
  email: text().notNull().unique(),
  passwordHash: text(),
  googleSubject: text().unique(),
  suspendedAt: timestamp({ withTimezone: true }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable('sessions', {
  tokenHash: text().primaryKey(),
  userId: text().notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
}, (t) => [index('sessions_expiry_idx').on(t.expiresAt), index('sessions_user_idx').on(t.userId)]);

export const authAttempts = pgTable('auth_attempts', {
  key: text().primaryKey(),
  count: integer().notNull(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
}, (t) => [index('auth_attempts_expiry_idx').on(t.expiresAt)]);

// Course identifiers are supplied by the module registry, never fixed language columns.
const syncColumns = {
  data: jsonb().notNull(),
  rev: integer().notNull().default(1),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
};

export const userProgress = pgTable(
  'user_progress',
  { userId: text().notNull().references(() => users.id, { onDelete: 'cascade' }), language: text().notNull(), course: text().notNull(), ...syncColumns },
  (t) => [primaryKey({ columns: [t.userId, t.language, t.course] })],
);

export const userProfile = pgTable('user_profile', { userId: text().primaryKey().references(() => users.id, { onDelete: 'cascade' }), ...syncColumns });

export const userStreak = pgTable('user_streak', { userId: text().primaryKey().references(() => users.id, { onDelete: 'cascade' }), ...syncColumns });


export const accountModeration = pgTable('account_moderation', {
  id: uuid().primaryKey().defaultRandom(),
  userId: text().notNull().references(() => users.id, { onDelete: 'cascade' }),
  adminId: text().references(() => users.id, { onDelete: 'set null' }),
  action: text({ enum: ['suspend', 'restore'] }).notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull(),
}, (t) => [
  index('account_moderation_user_idx').on(t.userId, t.createdAt),
  check('account_moderation_action', sql`${t.action} in ('suspend', 'restore')`),
]);

export const feedbackThreads = pgTable('feedback_threads', {
  userId: text().primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  updatedAt: timestamp({ withTimezone: true }).notNull(),
  lastAuthor: text({ enum: ['learner', 'admin'] }).notNull(),
}, (t) => [
  index('feedback_threads_recent_idx').on(t.updatedAt.desc(), t.userId.desc()),
  check('feedback_threads_author', sql`${t.lastAuthor} in ('learner', 'admin')`),
]);

export const feedbackMessages = pgTable('feedback_messages', {
  id: bigint({ mode: 'bigint' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text().notNull().references(() => feedbackThreads.userId, { onDelete: 'cascade' }),
  author: text({ enum: ['learner', 'admin'] }).notNull(),
  clientId: uuid().notNull(),
  body: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull(),
}, (t) => [
  index('feedback_messages_history_idx').on(t.userId, t.id.desc()),
  index('feedback_messages_recent_idx').on(t.userId, t.author, t.createdAt),
  unique('feedback_messages_retry_key').on(t.userId, t.author, t.clientId),
  check('feedback_messages_author', sql`${t.author} in ('learner', 'admin')`),
  check('feedback_messages_length', sql`char_length(${t.body}) between 1 and 2000`),
]);
