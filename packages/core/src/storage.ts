import { emptyProgress, PROGRESS_VERSION, sanitizeProgress } from './progress.ts';
import type { Progress } from './progress.ts';
import { emptyProfile, sanitizeProfile } from './profile.ts';
import type { Profile } from './profile.ts';
import { emptyStreak, sanitizeStreak } from './streak.ts';
import type { Streak } from './streak.ts';

/** Subset of the Web Storage API; a server-backed store can replace the whole ProgressStore instead. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ProgressScope {
  readonly language: string;
  readonly course: string;
}

/** `corrupt`: stored text was unreadable or invalid, empty state used. `unavailable`: storage cannot be read. */
export type LoadStatus = 'ok' | 'missing' | 'corrupt' | 'unavailable';

export interface LoadResult<T> {
  readonly value: T;
  readonly status: LoadStatus;
}

export interface ProgressStore {
  loadProgress(scope: ProgressScope): LoadResult<Progress>;
  /** False when the write failed (full, blocked or unavailable storage). */
  saveProgress(scope: ProgressScope, progress: Progress): boolean;
  loadStreak(): LoadResult<Streak>;
  saveStreak(streak: Streak): boolean;
  loadProfile(): LoadResult<Profile>;
  saveProfile(profile: Profile): boolean;
}

/** Bump the `v1` segment together with the stored shape; old keys are then simply ignored. */
export const KEY_PREFIX = `solo:v${PROGRESS_VERSION}`;
export const progressKey = ({ language, course }: ProgressScope): string =>
  `${KEY_PREFIX}:progress:${encodeURIComponent(language)}:${encodeURIComponent(course)}`;
export const STREAK_KEY = `${KEY_PREFIX}:streak`;
export const PROFILE_KEY = `${KEY_PREFIX}:profile`;

function read<T>(storage: KeyValueStorage | undefined, key: string, empty: () => T, sanitize: (value: unknown) => T | undefined): LoadResult<T> {
  if (!storage) return { value: empty(), status: 'unavailable' };
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    return { value: empty(), status: 'unavailable' };
  }
  if (raw === null) return { value: empty(), status: 'missing' };
  try {
    const parsed: unknown = JSON.parse(raw);
    const value = sanitize(parsed !== null && typeof parsed === 'object' ? (parsed as { data?: unknown }).data : undefined);
    return value === undefined ? { value: empty(), status: 'corrupt' } : { value, status: 'ok' };
  } catch {
    return { value: empty(), status: 'corrupt' };
  }
}

function write(storage: KeyValueStorage | undefined, key: string, data: unknown): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify({ v: PROGRESS_VERSION, data }));
    return true;
  } catch {
    return false;
  }
}

export function createProgressStore(storage: KeyValueStorage | undefined): ProgressStore {
  return {
    loadProgress: (scope) => read(storage, progressKey(scope), emptyProgress, sanitizeProgress),
    saveProgress: (scope, progress) => write(storage, progressKey(scope), progress),
    loadStreak: () => read(storage, STREAK_KEY, emptyStreak, sanitizeStreak),
    saveStreak: (streak) => write(storage, STREAK_KEY, streak),
    loadProfile: () => read(storage, PROFILE_KEY, emptyProfile, sanitizeProfile),
    saveProfile: (profile) => write(storage, PROFILE_KEY, profile),
  };
}

/** `globalThis.localStorage`, or undefined where it is missing or access throws (blocked site data). */
export function getLocalStorage(): KeyValueStorage | undefined {
  try {
    const storage = (globalThis as { localStorage?: KeyValueStorage }).localStorage;
    if (!storage) return undefined;
    const probe = `${KEY_PREFIX}:probe`;
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return undefined;
  }
}

export function createMemoryStorage(initial: Readonly<Record<string, string>> = {}): KeyValueStorage {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}
