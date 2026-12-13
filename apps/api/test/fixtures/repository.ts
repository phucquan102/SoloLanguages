import { randomUUID } from 'node:crypto';
import { emptyProgress, emptyStreak } from '@solo/core';
import type { Account, LearningState, ProfileState, Repository } from '@solo/db';

export function memoryRepository(): Repository {
  const accounts = new Map<string, Account>();
  const profiles = new Map<string, ProfileState>();
  const sessions = new Map<string, { userId: string; expiresAt: Date }>();
  const states = new Map<string, LearningState>();
  const streaks = new Map<string, LearningState['streak']>();
  const attempts = new Map<string, { count: number; expiresAt: number }>();
  const key = (userId: string, scope: { language: string; course: string }) => JSON.stringify([userId, scope.language, scope.course]);
  const repository: Repository = {
    async createAccount(email, passwordHash, displayName) {
      if (accounts.has(email)) return undefined;
      const account = { id: randomUUID(), email, passwordHash, googleSubject: null };
      accounts.set(email, account);
      profiles.set(account.id, { data: { version: 1, displayName, onboarded: false }, revision: 1 });
      return account;
    },
    async findAccount(email) { return accounts.get(email); },
    async findGoogleAccount(subject) { return [...accounts.values()].find(account => account.googleSubject === subject); },
    async createGoogleAccount(subject, email, displayName) {
      if (accounts.has(email) || [...accounts.values()].some(account => account.googleSubject === subject)) return undefined;
      const account = { id: randomUUID(), email, passwordHash: null, googleSubject: subject };
      accounts.set(email, account);
      profiles.set(account.id, { data: { version: 1, displayName, onboarded: false }, revision: 1 });
      return account;
    },
    async linkGoogleAccount(id, email, subject) {
      const account = accounts.get(email);
      if (!account || account.id !== id || (account.googleSubject !== null && account.googleSubject !== subject)
        || [...accounts.values()].some(row => row.id !== id && row.googleSubject === subject)) return false;
      account.googleSubject = subject;
      return true;
    },
    async createSession(userId, tokenHash, expiresAt) { sessions.set(tokenHash, { userId, expiresAt }); return true; },
    async findSession(tokenHash, now) {
      const session = sessions.get(tokenHash);
      return session && session.expiresAt > now ? [...accounts.values()].find((a) => a.id === session.userId) : undefined;
    },
    async deleteSession(tokenHash) { sessions.delete(tokenHash); },
    async consumeAuthAttempt(key, now) {
      let row = attempts.get(key);
      if (!row || row.expiresAt <= now.getTime()) { row = { count: 0, expiresAt: now.getTime() + 900_000 }; attempts.set(key, row); }
      row.count += 1;
      return row.count > 10 ? Math.ceil((row.expiresAt - now.getTime()) / 1000) : 0;
    },
    async readProfile(userId) { return structuredClone(profiles.get(userId)!); },
    async updateProfile(userId, revision, data) {
      if (profiles.get(userId)?.revision !== revision) return undefined;
      const saved = { data, revision: revision + 1 };
      profiles.set(userId, structuredClone(saved));
      return saved;
    },
    async readLearning(userId, scope) {
      const saved = states.get(key(userId, scope));
      return structuredClone({ progress: saved?.progress ?? emptyProgress(), revision: saved?.revision ?? 0, streak: streaks.get(userId) ?? emptyStreak() });
    },
    async updateLearning(userId, scope, revision, change) {
      const previous = await repository.readLearning(userId, scope);
      if (previous.revision !== revision) return undefined;
      const next = { ...change(previous), revision: revision + 1 };
      states.set(key(userId, scope), structuredClone(next));
      streaks.set(userId, structuredClone(next.streak));
      return structuredClone(next);
    },
    async close() {},
  };
  return repository;
}
