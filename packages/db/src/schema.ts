import { index, integer, jsonb, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text().primaryKey(),
  email: text().notNull().unique(),
  passwordHash: text(),
  googleSubject: text().unique(),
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
