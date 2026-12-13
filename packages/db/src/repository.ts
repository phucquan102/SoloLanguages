import type { Profile, Progress, Streak, ProgressScope } from '@solo/core';

export interface Account {
  id: string;
  email: string;
  passwordHash: string | null;
  googleSubject: string | null;
}
export interface ProfileState { data: Profile; revision: number }
export interface LearningState { progress: Progress; streak: Streak; revision: number }

/** Persistence boundary: route/service tests inject an implementation without a running database. */
export interface Repository {
  createAccount(email: string, passwordHash: string, displayName: string): Promise<Account | undefined>;
  findAccount(email: string): Promise<Account | undefined>;
  findGoogleAccount(subject: string): Promise<Account | undefined>;
  createGoogleAccount(subject: string, email: string, displayName: string): Promise<Account | undefined>;
  linkGoogleAccount(userId: string, email: string, subject: string): Promise<boolean>;
  createSession(userId: string, tokenHash: string, expiresAt: Date): Promise<boolean>;
  findSession(tokenHash: string, now: Date): Promise<Account | undefined>;
  deleteSession(tokenHash: string): Promise<void>;
  /** Shared across API instances. Returns seconds until retry, or zero when allowed. */
  consumeAuthAttempt(key: string, now: Date): Promise<number>;
  readProfile(userId: string): Promise<ProfileState>;
  updateProfile(userId: string, revision: number, data: Profile): Promise<ProfileState | undefined>;
  readLearning(userId: string, scope: ProgressScope): Promise<LearningState>;
  /** Atomic progress + global streak write, serialised per user across all courses. Undefined means stale revision. */
  updateLearning(userId: string, scope: ProgressScope, revision: number, change: (state: LearningState) => LearningState): Promise<LearningState | undefined>;
  close(): Promise<void>;
}
